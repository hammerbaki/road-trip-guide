import axios from "axios";
import * as cheerio from "cheerio";

const NAVER_HEADERS = {
  "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36",
  "Accept-Language": "ko-KR,ko;q=0.9",
  "Referer": "https://finance.naver.com",
};

function cleanNum(s: string): string {
  return s.replace(/[,\s]/g, "").trim();
}

export async function getStockPrice(stockCode = "005930"): Promise<Record<string, string>> {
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
    };

    console.log(`[Tool] get_stock_price: ${JSON.stringify(result).substring(0, 120)}`);
    return result;
  } catch (e: unknown) {
    console.error("[Tool] get_stock_price error:", e instanceof Error ? e.message : e);
    return { error: "현재 주가 조회가 일시적으로 어렵습니다. 잠시 후 다시 시도해 주세요." };
  }
}

export async function getMarketCap(stockCode = "005930"): Promise<Record<string, string>> {
  try {
    const url = `https://finance.naver.com/item/main.naver?code=${stockCode}`;
    const { data } = await axios.get(url, { headers: NAVER_HEADERS, timeout: 10000 });
    const $ = cheerio.load(data);

    const table = $(".tab_con1").first();
    const rows: Record<string, string> = {};
    table.find("tr").each((_: number, tr: cheerio.Element) => {
      const cells = $(tr).find("th, td");
      for (let i = 0; i < cells.length - 1; i += 2) {
        const key = $(cells[i]).text().trim();
        const val = $(cells[i + 1]).text().trim();
        if (key) rows[key] = val;
      }
    });

    const result: Record<string, string> = {
      stock_code: stockCode,
      market_cap: rows["시가총액"] || "조회 불가",
      per: rows["PER"] || "조회 불가",
      pbr: rows["PBR"] || "조회 불가",
      eps: rows["EPS"] || "조회 불가",
      bps: rows["BPS"] || "조회 불가",
      source: "Naver Finance",
      as_of: new Date().toLocaleString("ko-KR", { timeZone: "Asia/Seoul" }),
    };

    console.log(`[Tool] get_market_cap: ${JSON.stringify(result).substring(0, 120)}`);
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

    const frgnRatioCells: string[] = [];
    $("th.th_cop_comp6").closest("table").find("tr").each((_: number, tr: cheerio.Element) => {
      const th = $(tr).find("th").text().trim();
      const td = $(tr).find("td").first().text().trim();
      if (th.includes("외국인비율")) frgnRatioCells.push(td);
    });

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

export type ToolName =
  | "get_stock_price"
  | "get_market_cap"
  | "get_foreign_trading"
  | "get_stock_history"
  | "get_recent_disclosure"
  | "get_disclosure_detail";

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
    default:
      return { error: `알 수 없는 함수: ${name}` };
  }
}
