import axios from "axios";

const KAKAO_REST_API_KEY = process.env.KAKAO_REST_API_KEY;
const KAKAO_API_URL = "https://dapi.kakao.com/v2/local/search/keyword.json";

const CAFE_KEYWORDS = ["카페", "커피", "디저트", "베이커리", "케이크", "아이스크림", "빵", "브런치"];

const FRANCHISE_FILTER: string[] = [
  '파리바게뜨', '뚜레쥬르', '크리스피크림', '던킨',
  '스타벅스', '투썸플레이스', '이디야', '메가커피', '컴포즈커피', '빽다방', '할리스',
  '맥도날드', '버거킹', '롯데리아', 'KFC', '맘스터치', '노브랜드버거',
  'CU', 'GS25', '세븐일레븐', '이마트24',
  '교촌치킨', 'BBQ', 'BHC', '굽네치킨', '네네치킨',
  '도미노피자', '피자헛', '미스터피자', '파파존스',
  '본죽', '죽이야기', '김밥천국', '김가네'
];

export interface RestaurantResult {
  place_name: string;
  category_name: string;
  phone: string;
  address_name: string;
  road_address_name: string;
  x: string;
  y: string;
  distance: string;
  place_url: string;
}

export interface SearchRestaurantsResponse {
  results: RestaurantResult[];
  total_count: number;
  query_used: string;
  radius_used: number;
  center: { x: number; y: number };
  sort_used: string;
}

export interface MapMarker {
  name: string;
  lat: number;
  lng: number;
  category: string;
  phone: string;
  place_url: string;
  distance: string;
  address: string;
}

export async function searchRestaurants(
  query: string,
  x: number = 126.9718,
  y: number = 37.5413,
  radius: number = 1000,
  sort: 'distance' | 'accuracy' = 'accuracy',
): Promise<SearchRestaurantsResponse> {
  if (!KAKAO_REST_API_KEY) {
    console.error("[Namyeongdong] KAKAO_REST_API_KEY not set");
    return {
      results: [],
      total_count: 0,
      query_used: query,
      radius_used: radius,
      center: { x, y },
      sort_used: sort,
    };
  }

  const isCafe = CAFE_KEYWORDS.some((kw) => query.includes(kw));
  const categoryCode = isCafe ? "CE7" : "FD6";

  try {
    const resp = await axios.get(KAKAO_API_URL, {
      headers: {
        Authorization: `KakaoAK ${KAKAO_REST_API_KEY}`,
      },
      params: {
        query: query,
        x,
        y,
        radius,
        category_group_code: categoryCode,
        sort: sort,
        size: 5,
      },
      timeout: 5000,
    });

    const data = resp.data;

    const parseDocuments = (docs: any[]): RestaurantResult[] =>
      docs.map((doc: any) => ({
        place_name: doc.place_name,
        category_name: doc.category_name,
        phone: doc.phone || "",
        address_name: doc.address_name,
        road_address_name: doc.road_address_name || "",
        x: doc.x,
        y: doc.y,
        distance: doc.distance,
        place_url: doc.place_url,
      }));

    const applyFranchiseFilter = (items: RestaurantResult[]) =>
      items.filter(place => !FRANCHISE_FILTER.some(brand => (place.place_name || '').includes(brand)));

    let results = parseDocuments(data.documents || []);
    let filteredResults = applyFranchiseFilter(results);

    if (filteredResults.length <= 2) {
      const retryResp = await axios.get(KAKAO_API_URL, {
        headers: { Authorization: `KakaoAK ${KAKAO_REST_API_KEY}` },
        params: { query, x, y, radius, category_group_code: categoryCode, sort, size: 15 },
        timeout: 5000,
      });
      const retryResults = parseDocuments(retryResp.data.documents || []);
      filteredResults = applyFranchiseFilter(retryResults);
    }

    const finalResults = filteredResults.slice(0, 5);

    console.log(
      `[Namyeongdong] search_restaurants: query="${query}" radius=${radius} sort=${sort} raw=${results.length} filtered=${finalResults.length}`,
    );

    return {
      results: finalResults,
      total_count: finalResults.length,
      query_used: query,
      radius_used: radius,
      center: { x, y },
      sort_used: sort,
    };
  } catch (err: any) {
    console.error(
      "[Namyeongdong] Kakao API error:",
      err.response?.status,
      err.message,
    );
    return {
      results: [],
      total_count: 0,
      query_used: query,
      radius_used: radius,
      center: { x, y },
      sort_used: sort,
    };
  }
}

const KMA_API_KEY = process.env.KMA_API_KEY || '';
const KMA_BASE_URL = 'https://apis.data.go.kr/1360000/VilageFcstInfoService_2.0/getUltraSrtNcst';

const YONGSAN_NX = 60;
const YONGSAN_NY = 126;

const PTY_MAP: Record<string, string> = {
  '0': '없음',
  '1': '비',
  '2': '비/눈',
  '3': '눈',
  '5': '빗방울',
  '6': '빗방울눈날림',
  '7': '눈날림'
};

function getBaseDateTime(): { base_date: string; base_time: string } {
  const now = new Date();
  const kst = new Date(now.getTime() + 9 * 60 * 60 * 1000);

  let hour = kst.getUTCHours();
  const minutes = kst.getUTCMinutes();

  if (minutes < 40) {
    hour -= 1;
    if (hour < 0) {
      hour = 23;
      kst.setUTCDate(kst.getUTCDate() - 1);
    }
  }

  const base_date = kst.getUTCFullYear().toString() +
    String(kst.getUTCMonth() + 1).padStart(2, '0') +
    String(kst.getUTCDate()).padStart(2, '0');
  const base_time = String(hour).padStart(2, '0') + '00';

  return { base_date, base_time };
}

export interface WeatherResult {
  temperature: string;
  humidity: string;
  precipitation_type: string;
  precipitation_amount: string;
  wind_speed: string;
  base_date: string;
  base_time: string;
  description: string;
}

export async function getWeather(): Promise<WeatherResult> {
  const { base_date, base_time } = getBaseDateTime();

  const resp = await axios.get(KMA_BASE_URL, {
    params: {
      serviceKey: KMA_API_KEY,
      pageNo: 1,
      numOfRows: 10,
      dataType: 'JSON',
      base_date,
      base_time,
      nx: YONGSAN_NX,
      ny: YONGSAN_NY
    },
    timeout: 5000
    // 대안: 이중 인코딩 문제 발생 시 아래 URL 직접 조립 방식으로 교체
    // const url = `${KMA_BASE_URL}?serviceKey=${encodeURIComponent(KMA_API_KEY)}&pageNo=1&numOfRows=10&dataType=JSON&base_date=${base_date}&base_time=${base_time}&nx=${YONGSAN_NX}&ny=${YONGSAN_NY}`;
    // const resp = await axios.get(url, { timeout: 5000 });
  });

  const items = resp.data?.response?.body?.items?.item || [];

  const values: Record<string, string> = {};
  items.forEach((item: any) => {
    values[item.category] = item.obsrValue;
  });

  const temp = values['T1H'] || '알 수 없음';
  const humidity = values['REH'] || '알 수 없음';
  const ptyCode = values['PTY'] || '0';
  const rain = values['RN1'] || '0';
  const wind = values['WSD'] || '0';

  const ptyText = PTY_MAP[ptyCode] || '알 수 없음';

  let description = `현재 기온 ${temp}도`;
  if (ptyCode !== '0') {
    description += `, ${ptyText}이 내리고 있고 1시간 강수량은 ${rain}mm`;
  }
  description += `, 습도 ${humidity}%, 풍속 ${wind}m/s입니다.`;

  console.log(`[Namyeongdong] get_weather: base_date=${base_date} base_time=${base_time} temp=${temp} pty=${ptyText}`);

  return {
    temperature: temp,
    humidity,
    precipitation_type: ptyText,
    precipitation_amount: rain,
    wind_speed: wind,
    base_date,
    base_time,
    description
  };
}
