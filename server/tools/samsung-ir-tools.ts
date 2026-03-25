import axios from "axios";
import * as cheerio from "cheerio";

const NAVER_HEADERS = {
  "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36",
  "Accept-Language": "ko-KR,ko;q=0.9",
  "Referer": "https://finance.naver.com",
};

const KRX_BASE = "http://data-dbg.krx.co.kr/svc/apis";

let stockPriceCache: { data: Record<string, string>; timestamp: number } | null = null;
const STOCK_PRICE_CACHE_MS = 2 * 60 * 1000;

function formatTimeForTTS(): string {
  const now = new Date();
  const kst = new Date(now.getTime() + 9 * 60 * 60 * 1000);
  const hours = kst.getUTCHours();
  const minutes = kst.getUTCMinutes();
  const ampm = hours < 12 ? "오전" : "오후";
  const h12 = hours % 12 || 12;
  return `${ampm} ${h12}시 ${minutes < 10 ? "0" : ""}${minutes}분`;
}

function getMarketStatus(): string {
  const now = new Date();
  const kst = new Date(now.getTime() + 9 * 60 * 60 * 1000);
  const day = kst.getUTCDay();
  const totalMinutes = kst.getUTCHours() * 60 + kst.getUTCMinutes();
  if (day === 0 || day === 6) return "주말 (전주 종가 기준)";
  if (totalMinutes < 9 * 60) return "개장 전 (전일 종가 기준)";
  if (totalMinutes >= 15 * 60 + 30) return "장 마감 (15:30 기준)";
  return "장중";
}

function cleanNum(s: string): string {
  return s.replace(/[,\s]/g, "").trim();
}

/**
 * KST 기준 가장 최근 영업일(T-1)을 YYYYMMDD 문자열로 반환.
 * 주말이면 가장 최근 금요일로 거슬러 올라감.
 */
function getLastBusinessDay(offsetDays = 1): string {
  const now = new Date();
  // UTC+9 로 변환
  const kst = new Date(now.getTime() + 9 * 60 * 60 * 1000);
  kst.setUTCDate(kst.getUTCDate() - offsetDays);
  // 주말 건너뜀 (0=일요일, 6=토요일)
  while (kst.getUTCDay() === 0 || kst.getUTCDay() === 6) {
    kst.setUTCDate(kst.getUTCDate() - 1);
  }
  const y = kst.getUTCFullYear();
  const m = String(kst.getUTCMonth() + 1).padStart(2, "0");
  const d = String(kst.getUTCDate()).padStart(2, "0");
  return `${y}${m}${d}`;
}

/**
 * KRX OpenAPI GET 요청. AUTH_KEY 헤더 자동 포함.
 * KRX_API_KEY 미설정 시 Error 발생.
 */
async function krxGet(path: string, params: Record<string, string>): Promise<any> {
  const krxKey = process.env.KRX_API_KEY;
  if (!krxKey) throw new Error("KRX_API_KEY not set");
  const url = `${KRX_BASE}/${path}`;
  const { data } = await axios.get(url, {
    headers: { AUTH_KEY: krxKey },
    params,
    timeout: 8000,
  });
  return data;
}

/**
 * KRX sto/stk_bydd_trd에서 시가총액 조회 (T-1 기준).
 * MKTCAP, 종가, 거래량 포함. PER/PBR은 KRX 미제공 → Naver fallback에서 보완.
 * 종목을 찾지 못하거나 오류 시 null 반환 → Naver fallback.
 */
async function getMarketCapFromKRX(stockCode: string): Promise<Record<string, string> | null> {
  try {
    for (let offset = 1; offset <= 4; offset++) {
      const basDd = getLastBusinessDay(offset);
      // sto/stk_bydd_trd: 유가증권 일별매매정보 (MKTCAP 포함)
      const data = await krxGet("sto/stk_bydd_trd", { basDd });
      const items: any[] = data?.OutBlock_1 ?? [];
      if (items.length === 0) continue; // 공휴일 → 하루 더 거슬러 올라감

      // ISU_CD가 종목코드 형태("005930")로 저장됨
      const item = items.find(
        (i: any) => (i.ISU_CD ?? "") === stockCode || (i.ISU_SRT_CD ?? "") === stockCode
      );
      if (!item) return null;

      const marketCapRaw: string = item.MKTCAP ?? "";
      const closePrc: string = item.TDD_CLSPRC ?? "";
      const listShrs: string = item.LIST_SHRS ?? "";

      // 시가총액: 원 단위 → 조/억 단위 변환
      let marketCapDisp = "조회 불가";
      if (marketCapRaw) {
        const num = Number(cleanNum(marketCapRaw));
        if (!isNaN(num) && num > 0) {
          const jo = Math.floor(num / 1_000_000_000_000);
          const eok = Math.round((num % 1_000_000_000_000) / 100_000_000);
          marketCapDisp = jo > 0
            ? `${jo.toLocaleString("ko-KR")}조 ${eok.toLocaleString("ko-KR")}억 원`
            : `${eok.toLocaleString("ko-KR")}억 원`;
        }
      }

      // 상장주식수 (만 주 단위)
      let listShrsDisp = "";
      if (listShrs) {
        const num = Number(cleanNum(listShrs));
        if (!isNaN(num)) {
          listShrsDisp = `${Math.round(num / 10000).toLocaleString("ko-KR")}만 주`;
        }
      }

      return {
        stock_code: stockCode,
        market_cap: marketCapDisp,
        close_price_t1: closePrc ? `${Number(cleanNum(closePrc)).toLocaleString("ko-KR")}원` : "",
        listed_shares: listShrsDisp,
        source: "KRX",
        as_of: basDd,
      };
    }
    return null;
  } catch (e: unknown) {
    console.warn("[KRX] getMarketCap failed:", e instanceof Error ? e.message : e);
    return null;
  }
}

// ─── 공개 함수 ─────────────────────────────────────────────────────────────

export async function getStockPrice(stockCode = "005930"): Promise<Record<string, string>> {
  if (stockCode === "005930" && stockPriceCache && Date.now() - stockPriceCache.timestamp < STOCK_PRICE_CACHE_MS) {
    const ageSeconds = Math.floor((Date.now() - stockPriceCache.timestamp) / 1000);
    console.log(`[Tool] get_stock_price: cache hit (age: ${ageSeconds}s)`);
    return stockPriceCache.data;
  }
  try {
    const url = `https://finance.naver.com/item/main.naver?code=${stockCode}`;
    const { data } = await axios.get(url, { headers: NAVER_HEADERS, timeout: 10000 });
    const $ = cheerio.load(data);

    const current = cleanNum($(".no_today .blind").first().text());
    const change = cleanNum($(".no_exday .blind").eq(0).text());
    const isDown = $(".no_exday em").hasClass("no_down") || $(".no_exday span.ico").hasClass("down");
    const changeSign = isDown ? "-" : "+";
    const rate = cleanNum($(".no_exday .blind").eq(1).text());
    const volume = cleanNum($(".no_info .blind").eq(0).text());
    const open = cleanNum($(".no_info .blind").eq(1).text());
    const high = cleanNum($(".no_info .blind").eq(2).text());
    const low = cleanNum($(".no_info .blind").eq(3).text());

    const result: Record<string, string> = {
      stock_code: stockCode,
      current_price: current || "조회 불가",
      change: changeSign + change,
      change_rate: changeSign + rate + "%",
      volume,
      open,
      high,
      low,
      source: "Naver Finance",
      as_of: new Date().toLocaleString("ko-KR", { timeZone: "Asia/Seoul" }),
      as_of_spoken: formatTimeForTTS(),
      market_status: getMarketStatus(),
    };

    if (stockCode === "005930") {
      stockPriceCache = { data: result, timestamp: Date.now() };
    }
    console.log(`[Tool] get_stock_price: fetched fresh (${result.as_of_spoken}, ${result.market_status})`);
    return result;
  } catch (e: unknown) {
    console.error("[Tool] get_stock_price error:", e instanceof Error ? e.message : e);
    return { error: "현재 주가 조회가 일시적으로 어렵습니다. 잠시 후 다시 시도해 주세요." };
  }
}

/**
 * Naver Finance 투자지표 테이블에서 PER/PBR/EPS/BPS/배당수익률 파싱.
 * 셀렉터: th.th_cop_anal{N} 행의 첫 번째 td 값 (가장 최근 연도 기준).
 */
async function getNaverValuation(stockCode: string): Promise<Record<string, string>> {
  const url = `https://finance.naver.com/item/main.naver?code=${stockCode}`;
  const { data } = await axios.get(url, { headers: NAVER_HEADERS, timeout: 10000 });
  const $ = cheerio.load(data);

  const getMetric = (cls: string) =>
    $(`th.${cls}`).closest("tr").find("td").first()
      .text().replace(/[\s\n\t\xa0]+/g, "").trim();

  // 시가총액: em#_market_sum → "1,124조\n\t7,312\n\t억원" → 정규화
  const mktSumRaw = $("#_market_sum").text().replace(/[\s\n\t]+/g, " ").trim();
  // "1,124조 7,312 억원" → "1,124조 7,312억 원"
  const marketCap = mktSumRaw
    ? mktSumRaw.replace(/(\d)\s+(\d)/g, "$1$2").replace(/조\s+/, "조 ").replace(/\s*억원/, "억 원")
    : "";

  return {
    market_cap_naver: marketCap,
    eps: getMetric("th_cop_anal17"),      // EPS(원)
    bps: getMetric("th_cop_anal18"),      // BPS(원)
    per: getMetric("th_cop_anal20"),      // PER(배)
    pbr: getMetric("th_cop_anal21"),      // PBR(배)
    div_yield: getMetric("th_cop_anal22"), // 시가배당률(%)
  };
}

export async function getMarketCap(stockCode = "005930"): Promise<Record<string, string>> {
  const now = new Date().toLocaleString("ko-KR", { timeZone: "Asia/Seoul" });

  try {
    // KRX(시가총액·상장주식수) + Naver(PER/PBR/EPS/BPS) 병렬 조회
    const [krxResult, naverVal] = await Promise.allSettled([
      getMarketCapFromKRX(stockCode),
      getNaverValuation(stockCode),
    ]);

    const krx = krxResult.status === "fulfilled" ? krxResult.value : null;
    const naver = naverVal.status === "fulfilled" ? naverVal.value : null;

    const per = naver?.per || "조회 불가";
    const pbr = naver?.pbr || "조회 불가";
    const eps = naver?.eps || "조회 불가";
    const bps = naver?.bps || "조회 불가";
    const divYield = naver?.div_yield || "";

    if (krx) {
      // KRX 시가총액 + Naver PER/PBR 병합
      const result: Record<string, string> = {
        stock_code: stockCode,
        market_cap: krx.market_cap,
        close_price_t1: krx.close_price_t1 || "",
        listed_shares: krx.listed_shares || "",
        per: per !== "조회 불가" ? `${per}배` : per,
        pbr: pbr !== "조회 불가" ? `${pbr}배` : pbr,
        eps: eps !== "조회 불가" ? `${eps}원` : eps,
        bps: bps !== "조회 불가" ? `${bps}원` : bps,
        div_yield: divYield ? `${divYield}%` : "",
        source: "KRX + Naver Finance",
        as_of: `KRX ${krx.as_of} / Naver ${now}`,
      };
      console.log(`[Tool] get_market_cap (KRX+Naver): ${JSON.stringify(result).substring(0, 180)}`);
      return result;
    }

    // KRX 실패 → Naver 단독
    const result: Record<string, string> = {
      stock_code: stockCode,
      market_cap: naver?.market_cap_naver || "조회 불가",
      per: per !== "조회 불가" ? `${per}배` : per,
      pbr: pbr !== "조회 불가" ? `${pbr}배` : pbr,
      eps: eps !== "조회 불가" ? `${eps}원` : eps,
      bps: bps !== "조회 불가" ? `${bps}원` : bps,
      div_yield: divYield ? `${divYield}%` : "",
      source: "Naver Finance",
      as_of: now,
    };
    console.log(`[Tool] get_market_cap (Naver only): ${JSON.stringify(result).substring(0, 180)}`);
    return result;
  } catch (e: unknown) {
    console.error("[Tool] get_market_cap error:", e instanceof Error ? e.message : e);
    return { error: "시가총액 조회가 일시적으로 어렵습니다. 잠시 후 다시 시도해 주세요." };
  }
}

export async function getForeignTrading(stockCode = "005930"): Promise<Record<string, string>> {
  try {
    const url = `https://finance.naver.com/item/main.naver?code=${stockCode}`;
    const { data } = await axios.get(url, { headers: NAVER_HEADERS, timeout: 10000 });
    const $ = cheerio.load(data);

    const lwidthRows: Record<string, string> = {};
    $("table.lwidth tr").each((_: number, tr: cheerio.Element) => {
      const th = $(tr).find("th").text().trim();
      const td = $(tr).find("td").text().trim();
      if (th && td) lwidthRows[th] = td;
    });

    const holdingShares = cleanNum(lwidthRows["외국인보유주식수(B)"] || "");
    const limitShares = cleanNum(lwidthRows["외국인한도주식수(A)"] || "");
    const exhaustion = lwidthRows["외국인소진율(B/A)"] || "";

    const frgnNetBuySell: string[] = [];
    $("table.tb_type1").first().find("tr").each((_: number, tr: cheerio.Element) => {
      const cells = $(tr).find("td");
      const label = $(cells[0]).text().trim();
      if (label.includes("외국계")) {
        const buy = cleanNum($(cells[1]).text());
        const sell = cleanNum($(cells[2]).text());
        const net = cleanNum($(cells[3]).text());
        frgnNetBuySell.push(`매수:${buy} 매도:${sell} 순매수:${net}`);
      }
    });

    const result: Record<string, string> = {
      stock_code: stockCode,
      holdings_shares: holdingShares || "조회 불가",
      limit_shares: limitShares || "조회 불가",
      exhaustion_rate: exhaustion || "조회 불가",
      net_trade_today: frgnNetBuySell[0] || "조회 불가",
      source: "Naver Finance",
      as_of: new Date().toLocaleString("ko-KR", { timeZone: "Asia/Seoul" }),
    };

    console.log(`[Tool] get_foreign_trading: ${JSON.stringify(result).substring(0, 160)}`);
    return result;
  } catch (e: unknown) {
    console.error("[Tool] get_foreign_trading error:", e instanceof Error ? e.message : e);
    return { error: "외국인 매매 동향 조회가 일시적으로 어렵습니다. 잠시 후 다시 시도해 주세요." };
  }
}

const PERIOD_PAGES: Record<string, number> = {
  "1week": 1,
  "1month": 2,
  "3months": 5,
  "6months": 10,
  "1year": 20,
};

export async function getStockHistory(
  stockCode = "005930",
  period = "1month"
): Promise<Record<string, unknown>> {
  try {
    const pages = PERIOD_PAGES[period] ?? 2;
    const records: { date: string; close: string; change: string; volume: string }[] = [];

    for (let page = 1; page <= pages; page++) {
      const url = `https://finance.naver.com/item/sise_day.naver?code=${stockCode}&page=${page}`;
      const { data } = await axios.get(url, { headers: NAVER_HEADERS, timeout: 10000 });
      const $ = cheerio.load(data);

      $("table.type2 tr").each((_: number, tr: cheerio.Element) => {
        const tds = $(tr).find("td");
        if (tds.length < 7) return;
        const date = $(tds[0]).text().trim();
        const close = cleanNum($(tds[1]).text());
        const change = $(tds[2]).text().trim();
        const volume = cleanNum($(tds[6]).text());
        if (date && close) {
          records.push({ date, close, change, volume });
        }
      });

      if (page < pages) await new Promise((r) => setTimeout(r, 200));
    }

    console.log(`[Tool] get_stock_history: ${records.length} records for ${period}`);
    return {
      stock_code: stockCode,
      period,
      records: records.slice(0, 30),
      source: "Naver Finance",
      as_of: new Date().toLocaleString("ko-KR", { timeZone: "Asia/Seoul" }),
    };
  } catch (e: unknown) {
    console.error("[Tool] get_stock_history error:", e instanceof Error ? e.message : e);
    return { error: "주가 이력 조회가 일시적으로 어렵습니다. 잠시 후 다시 시도해 주세요." };
  }
}

export async function getRecentDisclosure(
  corpCode = "00126380",
  days = 7
): Promise<Record<string, unknown>> {
  try {
    const dartKey = process.env.DART_API_KEY;
    if (!dartKey) {
      return { error: "DART_API_KEY가 설정되지 않았습니다. 환경변수를 확인해 주세요." };
    }

    const today = new Date();
    const startDate = new Date(today);
    startDate.setDate(today.getDate() - days);

    const fmt = (d: Date) =>
      `${d.getFullYear()}${String(d.getMonth() + 1).padStart(2, "0")}${String(d.getDate()).padStart(2, "0")}`;

    const url = "https://opendart.fss.or.kr/api/list.json";
    const params = {
      crtfc_key: dartKey,
      corp_code: corpCode,
      bgn_de: fmt(startDate),
      end_de: fmt(today),
      page_count: 10,
    };

    const { data } = await axios.get(url, { params, timeout: 10000 });

    if (data.status !== "000") {
      return {
        error: `DART 조회 실패: ${data.message || "알 수 없는 오류"}`,
        status: data.status,
      };
    }

    const disclosures = (data.list || []).map((item: Record<string, string>) => ({
      title: item.report_nm,
      date: item.rcept_dt,
      rcept_no: item.rcept_no,
      submitter: item.flr_nm,
    }));

    console.log(`[Tool] get_recent_disclosure: ${disclosures.length} disclosures`);
    return {
      corp_code: corpCode,
      period_days: days,
      total_count: disclosures.length,
      disclosures,
      as_of: new Date().toLocaleString("ko-KR", { timeZone: "Asia/Seoul" }),
    };
  } catch (e: unknown) {
    console.error("[Tool] get_recent_disclosure error:", e instanceof Error ? e.message : e);
    return { error: "공시 조회가 일시적으로 어렵습니다. 잠시 후 다시 시도해 주세요." };
  }
}

export async function getDisclosureDetail(rcept_no: string): Promise<Record<string, string>> {
  if (!rcept_no) {
    return { error: "접수번호(rcept_no)가 필요합니다." };
  }
  const viewer_url = `https://dart.fss.or.kr/dsaf001/main.do?rcept_no=${rcept_no}`;
  console.log(`[Tool] get_disclosure_detail: rcept_no=${rcept_no}`);
  return {
    rcept_no,
    viewer_url,
    message: `DART 공시 원문은 다음 링크에서 확인하실 수 있습니다: ${viewer_url}`,
  };
}

/**
 * KOSPI 종합지수 조회.
 * 1순위: KRX Open API (idx/kospi_dd_trd) — API 키 권한 부여 시 자동 사용
 * 2순위: Naver 모바일 API (m.stock.naver.com) — 항상 최신 실시간 데이터
 */
export async function getKospiIndex(date = ""): Promise<Record<string, string>> {
  // 1순위: KRX Open API 시도 (권한 있을 때)
  const krxKey = process.env.KRX_API_KEY;
  if (krxKey) {
    try {
      const targetDates: string[] = [];
      if (date && /^\d{8}$/.test(date)) {
        targetDates.push(date);
      } else {
        for (let offset = 1; offset <= 4; offset++) {
          targetDates.push(getLastBusinessDay(offset));
        }
      }

      for (const basDd of targetDates) {
        const data = await krxGet("idx/kospi_dd_trd", { basDd });
        const items: any[] = data?.OutBlock_1 ?? [];
        if (items.length === 0) continue;

        const item = items.find((i: any) => {
          const nm: string = (i.IDX_NM ?? i.idxNm ?? i.idx_nm ?? "").toString();
          return nm === "코스피" || nm.toUpperCase() === "KOSPI";
        });
        if (!item) continue;

        const clsPrc: string = item.CLSPRC_IDX ?? item.clsprcIdx ?? item.CLSPRC ?? item.clsprc ?? "";
        const prevDiff: string = item.CMPPREVDD_IDX ?? item.cmpprevddIdx ?? item.PRDY_VRSS ?? item.prdyVrss ?? "";
        const flucRt: string = item.FLUC_RT ?? item.flucRt ?? item.fluc_rt ?? "";

        const result: Record<string, string> = {
          index_name: "KOSPI",
          index_value: clsPrc ? Number(cleanNum(clsPrc)).toLocaleString("ko-KR") : "조회 불가",
          change: prevDiff || "조회 불가",
          change_rate: flucRt ? `${flucRt}%` : "조회 불가",
          source: "KRX",
          as_of: basDd,
        };

        console.log(`[Tool] get_kospi_index (KRX): ${JSON.stringify(result)}`);
        return result;
      }
    } catch (e: unknown) {
      console.warn("[KRX] get_kospi_index failed, falling back to Naver:", e instanceof Error ? e.message : e);
    }
  }

  // 2순위: Naver 모바일 API — 실시간 KOSPI
  try {
    const { data } = await axios.get("https://m.stock.naver.com/api/index/KOSPI/basic", {
      headers: { "User-Agent": NAVER_HEADERS["User-Agent"] },
      timeout: 8000,
    });

    const closePrice: string = data.closePrice ?? "";
    const change: string = data.compareToPreviousClosePrice ?? "";
    const changeDir: string = data.compareToPreviousPrice?.text ?? "";
    const changeRate: string = data.fluctuationsRatio ?? "";
    const marketStatus: string = data.marketStatus ?? "";

    // 방향 부호: 상승 → +, 하락 → -, 보합 → ""
    const sign = changeDir === "상승" ? "+" : changeDir === "하락" ? "-" : "";
    const changeAbs = change.replace(/^-/, "");

    const result: Record<string, string> = {
      index_name: "KOSPI",
      index_value: closePrice || "조회 불가",
      change: change ? `${sign}${changeAbs}` : "조회 불가",
      change_rate: changeRate ? `${sign}${changeRate.replace(/^-/, "")}%` : "조회 불가",
      market_status: marketStatus === "OPEN" ? "장중" : marketStatus === "CLOSE" ? "장마감" : marketStatus,
      source: "Naver Finance",
      as_of: new Date().toLocaleString("ko-KR", { timeZone: "Asia/Seoul" }),
    };

    console.log(`[Tool] get_kospi_index (Naver): ${JSON.stringify(result)}`);
    return result;
  } catch (e: unknown) {
    console.error("[Tool] get_kospi_index error:", e instanceof Error ? e.message : e);
    return { error: "KOSPI 지수 조회가 일시적으로 어렵습니다. 잠시 후 다시 시도해 주세요." };
  }
}

/**
 * KOSPI 지수 일별 이력 조회 (추이 차트용).
 * Naver Finance sise_index_day 스크래핑 — 개별 종목 sise_day와 동일한 HTML 테이블 방식.
 */
export async function getKospiHistory(period = "1month"): Promise<Record<string, unknown>> {
  try {
    const PERIOD_PAGES: Record<string, number> = {
      "1week": 1, "1month": 2, "3months": 5, "6months": 10, "1year": 20,
    };
    const pages = PERIOD_PAGES[period] ?? 2;
    const records: { date: string; close: number }[] = [];

    for (let page = 1; page <= pages; page++) {
      const url = `https://finance.naver.com/sise/sise_index_day.naver?code=KOSPI&page=${page}`;
      const { data } = await axios.get(url, {
        headers: { ...NAVER_HEADERS, Referer: "https://finance.naver.com/sise/" },
        timeout: 10000,
      });
      const $ = cheerio.load(data);

      $("table.type_1 tr, table tr").each((_: number, tr: cheerio.Element) => {
        const tds = $(tr).find("td");
        if (tds.length < 2) return;
        const dateText = $(tds[0]).text().trim();
        const closeText = cleanNum($(tds[1]).text());
        if (!dateText || !closeText) return;
        // 날짜 형식: "2026.03.24" → "20260324"
        const dateMatch = dateText.match(/(\d{4})\.(\d{2})\.(\d{2})/);
        if (!dateMatch) return;
        const dateKey = `${dateMatch[1]}${dateMatch[2]}${dateMatch[3]}`;
        const close = parseFloat(closeText.replace(/,/g, ""));
        if (close > 0 && !records.some((r) => r.date === dateKey)) {
          records.push({ date: dateKey, close });
        }
      });

      if (page < pages) await new Promise((r) => setTimeout(r, 200));
    }

    console.log(`[Tool] get_kospi_history (Naver scrape): ${records.length} records for ${period}`);
    return {
      index_name: "KOSPI",
      period,
      records: records.slice(0, 60),
      source: "Naver Finance",
      as_of: new Date().toLocaleString("ko-KR", { timeZone: "Asia/Seoul" }),
    };
  } catch (e: unknown) {
    console.error("[Tool] get_kospi_history error:", e instanceof Error ? e.message : e);
    return { error: "KOSPI 지수 추이 조회가 일시적으로 어렵습니다. 잠시 후 다시 시도해 주세요." };
  }
}

// ─── 디스패처 ───────────────────────────────────────────────────────────────

export type ToolName =
  | "get_stock_price"
  | "get_market_cap"
  | "get_foreign_trading"
  | "get_stock_history"
  | "get_recent_disclosure"
  | "get_disclosure_detail"
  | "get_kospi_index"
  | "get_kospi_history";

export async function dispatchTool(
  name: ToolName,
  args: Record<string, unknown>
): Promise<unknown> {
  switch (name) {
    case "get_stock_price":
      return getStockPrice((args.stock_code as string) || "005930");
    case "get_market_cap":
      return getMarketCap((args.stock_code as string) || "005930");
    case "get_foreign_trading":
      return getForeignTrading((args.stock_code as string) || "005930");
    case "get_stock_history":
      return getStockHistory(
        (args.stock_code as string) || "005930",
        (args.period as string) || "1month"
      );
    case "get_recent_disclosure":
      return getRecentDisclosure(
        (args.corp_code as string) || "00126380",
        (args.days as number) || 7
      );
    case "get_disclosure_detail":
      return getDisclosureDetail(args.rcept_no as string);
    case "get_kospi_index":
      return getKospiIndex((args.date as string) || "");
    case "get_kospi_history":
      return getKospiHistory((args.period as string) || "1month");
    default:
      return { error: `알 수 없는 함수: ${name}` };
  }
}
