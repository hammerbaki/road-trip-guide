import axios from "axios";

const KAKAO_REST_API_KEY = process.env.KAKAO_REST_API_KEY;
const KAKAO_API_URL = "https://dapi.kakao.com/v2/local/search/keyword.json";

const CAFE_KEYWORDS = ["카페", "커피", "디저트", "베이커리", "케이크", "아이스크림", "빵", "브런치"];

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
): Promise<SearchRestaurantsResponse> {
  if (!KAKAO_REST_API_KEY) {
    console.error("[Namyeongdong] KAKAO_REST_API_KEY not set");
    return {
      results: [],
      total_count: 0,
      query_used: query,
      radius_used: radius,
      center: { x, y },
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
        query: `남영동 ${query}`,
        x,
        y,
        radius,
        category_group_code: categoryCode,
        sort: "distance",
        size: 5,
      },
      timeout: 5000,
    });

    const data = resp.data;

    const results: RestaurantResult[] = (data.documents || []).map(
      (doc: any) => ({
        place_name: doc.place_name,
        category_name: doc.category_name,
        phone: doc.phone || "",
        address_name: doc.address_name,
        road_address_name: doc.road_address_name || "",
        x: doc.x,
        y: doc.y,
        distance: doc.distance,
        place_url: doc.place_url,
      }),
    );

    console.log(
      `[Namyeongdong] search_restaurants: query="${query}" radius=${radius} results=${results.length}`,
    );

    return {
      results,
      total_count: data.meta?.total_count || 0,
      query_used: query,
      radius_used: radius,
      center: { x, y },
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
    };
  }
}
