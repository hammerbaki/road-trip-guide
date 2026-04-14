import { useRef, useEffect, useState, useCallback, useMemo } from "react";
import { useQuery } from "@tanstack/react-query";
import { type AgentMode, type BrandType, type ChatMode, type Persona } from "@shared/schema";
import { PersonaSelector } from "@/components/persona-selector";
import { Button } from "@/components/ui/button";
import { Bot, User, Loader2, RotateCcw, Play, SkipForward, Send, MessageSquareText, Mic, ChevronDown, ChevronUp, RefreshCw, TrendingUp, TrendingDown, Smartphone, X, Search, Home, BarChart2, Briefcase, Plus, Square, Volume2, MapPin, Phone, ExternalLink, Navigation, UtensilsCrossed, Coffee, Users, MessageCircle, Clock, CloudSun } from "lucide-react";
import { LineChart, Line, BarChart, Bar, PieChart, Pie, Cell, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from "recharts";
import { useTypewriter } from "@/hooks/use-typewriter";
import { useAudioRecorder } from "@/hooks/use-audio-recorder";
import { cleanMarkdown } from "@/lib/text-cleaner";
import { renderSimpleMarkdown } from "@/lib/render-markdown";
import { formatPlainToMarkdown } from "@/lib/format-plain-to-markdown";
import brandLogo from "@assets/blackyak_trimmed.png";
import kleannaraLogo from "@assets/kleannara_logo_trimmed.png";
import kaimLogo from "@assets/image_1771836807892.png";
import careerLogo from "@assets/image_1771809784332.png";
import samsungIRLogo from "@assets/image_1774254007864.png";
import samsungMobileLogo from "@assets/image_1774399320518.png";
import aidangilLogo from "@assets/image_1776062412564.png";

export type VoiceMode = "text" | "voice";

export interface SuggestChipData {
  label: string;
  cardId: string;
}

export type ChartDataType = "stock_price" | "stock_comparison" | "stock_price_dual" | "stock_price_bar" | "performance" | "segment";

export interface StockPricePoint { date: string; price: number; }
export interface PerfPoint { year: string; revenue: number; operatingProfit: number; }
export interface SegmentPoint { name: string; value: number; color: string; }
export interface ComparisonStock {
  code: string;
  name: string;
  color: string;
  price?: number;
  change?: number;
  changePct?: number;
  isUp?: boolean;
}

export interface ChartData {
  type: ChartDataType;
  title: string;
  subtitle?: string;
  period?: string;
  stocks?: ComparisonStock[];
  data: StockPricePoint[] | PerfPoint[] | SegmentPoint[] | Record<string, string | number>[];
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

export interface SimMessage {
  id: string;
  role: "client" | "atlas";
  content: string;
  timestamp: number;
  fadeIn?: boolean;
  audioLoading?: boolean;
  audioReady?: boolean;
  suggestChips?: SuggestChipData[];
  functionCalling?: boolean;
  charts?: ChartData[];
  markers?: MapMarker[];
  sort_used?: string;
}

function ChartCard({ chart }: { chart: ChartData }) {
  const tickStyle = { fontSize: 9, fill: "rgba(255,255,255,0.65)" };
  const tooltipStyle = {
    contentStyle: { background: "#1a2540", border: "1px solid rgba(255,255,255,0.15)", borderRadius: 8, fontSize: 11 },
    itemStyle: { color: "#fff" },
    labelStyle: { color: "rgba(255,255,255,0.8)", marginBottom: 2 },
  };
  const Subtitle = ({ text }: { text?: string }) =>
    text ? <div className="text-[10px] text-white/65 mt-0.5">{text}</div> : null;

  if (chart.type === "stock_price") {
    const data = chart.data as StockPricePoint[];
    const prices = data.map((d) => d.price);
    const minP = Math.min(...prices);
    const maxP = Math.max(...prices);
    const latest = prices[prices.length - 1];
    const first = prices[0];
    const change = latest - first;
    const changePct = ((change / first) * 100).toFixed(2);
    const isUp = change >= 0;
    const formatDate = (d: string) => {
      if (!d) return "";
      const parts = d.split("-");
      if (parts.length === 3) return `${parts[1]}/${parts[2]}`;
      return d;
    };
    return (
      <div className="mt-2 rounded-2xl overflow-hidden border border-white/10 bg-[#0B1628]">
        <div className="px-4 pt-3 pb-1">
          <div className="text-xs font-bold text-white tracking-wide">{chart.title}</div>
          <Subtitle text={chart.subtitle} />
          <div className="flex items-baseline gap-2 mt-1">
            <span className="text-xl font-bold text-white">{latest.toLocaleString()}원</span>
            <span className={`text-xs font-semibold ${isUp ? "text-red-400" : "text-blue-400"}`}>
              {isUp ? "▲" : "▼"} {Math.abs(change).toLocaleString()}원 ({isUp ? "+" : ""}{changePct}%)
            </span>
          </div>
        </div>
        <ResponsiveContainer width="100%" height={140}>
          <LineChart data={data} margin={{ top: 4, right: 12, left: -20, bottom: 0 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.07)" />
            <XAxis dataKey="date" tickFormatter={formatDate} tick={tickStyle} interval="preserveStartEnd" />
            <YAxis domain={[minP * 0.98, maxP * 1.02]} tick={tickStyle} tickFormatter={(v) => `${(v / 1000).toFixed(0)}k`} />
            <Tooltip {...tooltipStyle} formatter={(v: number) => [`${v.toLocaleString()}원`, "주가"]} labelFormatter={formatDate} />
            <Line type="monotone" dataKey="price" stroke={isUp ? "#f87171" : "#60a5fa"} strokeWidth={2} dot={false} activeDot={{ r: 4 }} />
          </LineChart>
        </ResponsiveContainer>
      </div>
    );
  }

  if (chart.type === "stock_comparison") {
    const stocks = chart.stocks || [];
    const data = chart.data as Record<string, string | number>[];
    const formatDate = (d: string) => {
      if (!d) return "";
      const parts = String(d).replace(/\./g, "-").split("-");
      if (parts.length >= 3) return `${parts[1]}/${parts[2]}`;
      return String(d);
    };
    const formatPct = (v: number) => `${v >= 0 ? "+" : ""}${v.toFixed(1)}%`;
    const latestRow = data[data.length - 1] || {};
    return (
      <div className="mt-2 rounded-2xl overflow-hidden border border-white/10 bg-[#0B1628]">
        <div className="px-4 pt-3 pb-1">
          <div className="text-xs font-bold text-white tracking-wide">{chart.title}</div>
          <Subtitle text={chart.subtitle} />
          <div className="flex items-center gap-3 mt-1.5">
            {stocks.map((s) => {
              const v = typeof latestRow[s.code] === "number" ? (latestRow[s.code] as number) : null;
              return (
                <div key={s.code} className="flex items-center gap-1">
                  <span className="text-[10px] font-semibold" style={{ color: s.color }}>{s.name}</span>
                  {v !== null && (
                    <span className="text-[10px] font-medium" style={{ color: v >= 0 ? "#f87171" : "#60a5fa" }}>
                      {formatPct(v)}
                    </span>
                  )}
                </div>
              );
            })}
          </div>
        </div>
        <ResponsiveContainer width="100%" height={150}>
          <LineChart data={data} margin={{ top: 4, right: 12, left: -16, bottom: 0 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.07)" />
            <XAxis dataKey="date" tickFormatter={formatDate} tick={tickStyle} interval="preserveStartEnd" />
            <YAxis tick={tickStyle} tickFormatter={(v) => `${v >= 0 ? "+" : ""}${v.toFixed(0)}%`} />
            <Tooltip
              {...tooltipStyle}
              formatter={(v: number, key: string) => {
                const st = stocks.find((s) => s.code === key);
                return [formatPct(v), st ? st.name : key];
              }}
              labelFormatter={formatDate}
            />
            {stocks.map((s) => (
              <Line key={s.code} type="monotone" dataKey={s.code} stroke={s.color} strokeWidth={2} dot={false} activeDot={{ r: 4 }} connectNulls />
            ))}
          </LineChart>
        </ResponsiveContainer>
        <div className="flex items-center justify-center gap-4 pb-3">
          {stocks.map((s) => (
            <div key={s.code} className="flex items-center gap-1.5">
              <div className="w-3 h-0.5 rounded-full" style={{ background: s.color }} />
              <span className="text-[10px] text-white/85">{s.name}</span>
            </div>
          ))}
        </div>
      </div>
    );
  }

  if (chart.type === "stock_price_dual") {
    const stocks = chart.stocks || [];
    const data = chart.data as Record<string, string | number>[];
    const formatDate = (d: string) => {
      if (!d) return "";
      const parts = String(d).replace(/\./g, "-").split("-");
      if (parts.length >= 3) return `${parts[1]}/${parts[2]}`;
      return String(d);
    };
    const left = stocks[0];
    const right = stocks[1];
    const latestRow = data[data.length - 1] || {};
    return (
      <div className="mt-2 rounded-2xl overflow-hidden border border-white/10 bg-[#0B1628]">
        <div className="px-4 pt-3 pb-1">
          <div className="text-xs font-bold text-white tracking-wide">{chart.title}</div>
          <Subtitle text={chart.subtitle} />
          <div className="flex items-center gap-3 mt-1.5">
            {stocks.map((s) => {
              const v = typeof latestRow[s.code] === "number" ? (latestRow[s.code] as number) : null;
              return (
                <div key={s.code} className="flex items-center gap-1">
                  <span className="text-[10px] font-semibold" style={{ color: s.color }}>{s.name}</span>
                  {v !== null && (
                    <span className="text-[10px] font-medium text-white/70">{v.toLocaleString()}원</span>
                  )}
                </div>
              );
            })}
          </div>
        </div>
        <ResponsiveContainer width="100%" height={160}>
          <LineChart data={data} margin={{ top: 6, right: 36, left: -16, bottom: 0 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.07)" />
            <XAxis dataKey="date" tickFormatter={formatDate} tick={tickStyle} interval="preserveStartEnd" />
            {left && <YAxis yAxisId="left" orientation="left" tick={tickStyle} tickFormatter={(v) => `${(v / 1000).toFixed(0)}k`} />}
            {right && <YAxis yAxisId="right" orientation="right" tick={tickStyle} tickFormatter={(v) => `${(v / 1000).toFixed(0)}k`} />}
            <Tooltip
              {...tooltipStyle}
              formatter={(v: number, key: string) => {
                const st = stocks.find((s) => s.code === key);
                return [`${v.toLocaleString()}원`, st ? st.name : key];
              }}
              labelFormatter={formatDate}
            />
            {left && <Line yAxisId="left" type="monotone" dataKey={left.code} stroke={left.color} strokeWidth={2} dot={false} activeDot={{ r: 4 }} connectNulls />}
            {right && <Line yAxisId="right" type="monotone" dataKey={right.code} stroke={right.color} strokeWidth={2} dot={false} activeDot={{ r: 4 }} connectNulls strokeDasharray="5 3" />}
          </LineChart>
        </ResponsiveContainer>
        <div className="flex items-center justify-center gap-4 pb-2">
          {left && (
            <div className="flex items-center gap-1.5">
              <div className="w-3 h-0.5 rounded-full" style={{ background: left.color }} />
              <span className="text-[9px] text-white/75">{left.name} (좌축)</span>
            </div>
          )}
          {right && (
            <div className="flex items-center gap-1.5">
              <div className="w-5 h-0" style={{ borderTop: `2px dashed ${right.color}` }} />
              <span className="text-[9px] text-white/75">{right.name} (우축)</span>
            </div>
          )}
        </div>
      </div>
    );
  }

  if (chart.type === "stock_price_bar") {
    const stocks = chart.stocks || [];
    const maxPrice = Math.max(...stocks.map((s) => s.price ?? 0));
    return (
      <div className="mt-2 rounded-2xl overflow-hidden border border-white/10 bg-[#0B1628]">
        <div className="px-4 pt-3 pb-2">
          <div className="text-xs font-bold text-white tracking-wide">{chart.title}</div>
          <Subtitle text={chart.subtitle} />
        </div>
        <div className="px-4 pb-4 flex flex-col gap-3">
          {stocks.map((s) => {
            const barPct = maxPrice > 0 ? ((s.price ?? 0) / maxPrice) * 100 : 0;
            const isUp = s.isUp ?? true;
            return (
              <div key={s.code}>
                <div className="flex items-center justify-between mb-1">
                  <div className="flex items-center gap-1.5">
                    <div className="w-2 h-2 rounded-full flex-shrink-0" style={{ background: s.color }} />
                    <span className="text-[11px] font-semibold text-white/90">{s.name}</span>
                    <span className="text-[10px] text-white/55">{s.code}</span>
                  </div>
                  <div className="flex items-baseline gap-1.5">
                    <span className="text-sm font-bold text-white">{(s.price ?? 0).toLocaleString()}원</span>
                    <span className={`text-[10px] font-semibold ${isUp ? "text-red-400" : "text-blue-400"}`}>
                      {isUp ? "▲" : "▼"} {Math.abs(s.change ?? 0).toLocaleString()}원 ({isUp ? "+" : "-"}{(s.changePct ?? 0).toFixed(2)}%)
                    </span>
                  </div>
                </div>
                <div className="h-2 rounded-full bg-white/8 overflow-hidden">
                  <div className="h-full rounded-full transition-all" style={{ width: `${barPct}%`, background: s.color, opacity: 0.85 }} />
                </div>
              </div>
            );
          })}
        </div>
      </div>
    );
  }

  if (chart.type === "performance") {
    const data = chart.data as PerfPoint[];
    return (
      <div className="mt-2 rounded-2xl overflow-hidden border border-white/10 bg-[#0B1628]">
        <div className="px-4 pt-3 pb-1">
          <div className="text-xs font-bold text-white tracking-wide">{chart.title}</div>
          <Subtitle text={chart.subtitle} />
        </div>
        <ResponsiveContainer width="100%" height={150}>
          <BarChart data={data} margin={{ top: 4, right: 12, left: -20, bottom: 0 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.07)" />
            <XAxis dataKey="year" tick={tickStyle} />
            <YAxis tick={tickStyle} tickFormatter={(v) => `${v}조`} />
            <Tooltip {...tooltipStyle} formatter={(v: number, name: string) => [`${v}조 원`, name === "revenue" ? "매출" : "영업이익"]} />
            <Bar dataKey="revenue" fill="#2563EB" radius={[3, 3, 0, 0]} />
            <Bar dataKey="operatingProfit" fill="#60A5FA" radius={[3, 3, 0, 0]} />
          </BarChart>
        </ResponsiveContainer>
        <div className="flex items-center justify-center gap-4 pb-3">
          <div className="flex items-center gap-1.5">
            <div className="w-3 h-2.5 rounded-sm bg-[#2563EB]" />
            <span className="text-[10px] text-white/85">매출</span>
          </div>
          <div className="flex items-center gap-1.5">
            <div className="w-3 h-2.5 rounded-sm bg-[#60A5FA]" />
            <span className="text-[10px] text-white/85">영업이익</span>
          </div>
        </div>
      </div>
    );
  }

  if (chart.type === "segment") {
    const data = chart.data as SegmentPoint[];
    const RADIAN = Math.PI / 180;
    const renderLabel = ({ cx, cy, midAngle, outerRadius, percent }: { cx: number; cy: number; midAngle: number; outerRadius: number; percent: number }) => {
      if (percent < 0.08) return null;
      const r = outerRadius + 14;
      const x = cx + r * Math.cos(-midAngle * RADIAN);
      const y = cy + r * Math.sin(-midAngle * RADIAN);
      return (
        <text x={x} y={y} fill="rgba(255,255,255,0.9)" textAnchor="middle" dominantBaseline="central" fontSize={9} fontWeight={600}>
          {`${(percent * 100).toFixed(0)}%`}
        </text>
      );
    };
    return (
      <div className="mt-2 rounded-2xl overflow-hidden border border-white/10 bg-[#0B1628]">
        <div className="px-4 pt-3 pb-0">
          <div className="text-xs font-bold text-white tracking-wide">{chart.title}</div>
          <Subtitle text={chart.subtitle} />
        </div>
        <ResponsiveContainer width="100%" height={170}>
          <PieChart>
            <Pie
              data={data}
              cx="50%"
              cy="50%"
              innerRadius={42}
              outerRadius={62}
              dataKey="value"
              paddingAngle={2}
              labelLine={false}
              label={renderLabel}
            >
              {data.map((entry, i) => <Cell key={i} fill={entry.color} />)}
            </Pie>
            <Tooltip
              {...tooltipStyle}
              formatter={(v: number, _: string, props: { payload?: { name?: string } }) => [`${v}조 원`, props?.payload?.name ?? ""]}
            />
          </PieChart>
        </ResponsiveContainer>
        <div className="flex flex-wrap justify-center gap-x-3 gap-y-1 px-4 pb-3">
          {data.map((d, i) => (
            <div key={i} className="flex items-center gap-1.5 min-w-0">
              <div className="w-2 h-2 rounded-sm flex-shrink-0" style={{ background: d.color }} />
              <span className="text-[9px] text-white/80 whitespace-nowrap">{d.name}</span>
              <span className="text-[9px] text-white/60">{d.value}조</span>
            </div>
          ))}
        </div>
      </div>
    );
  }

  return null;
}

function KakaoMapEmbed({ markers }: { markers: MapMarker[] }) {
  const srcdoc = useMemo(() => {
    if (markers.length === 0) return "";
    const compact = markers.map(m => ({
      name: m.name,
      lat: m.lat,
      lng: m.lng,
      place_url: m.place_url || ""
    }));
    const markersJson = JSON.stringify(compact).replace(/</g, "\\u003c").replace(/>/g, "\\u003e");
    return `<!DOCTYPE html>
<html><head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<link rel="stylesheet" href="https://unpkg.com/leaflet@1.9.4/dist/leaflet.css" crossorigin="anonymous"/>
<script src="https://unpkg.com/leaflet@1.9.4/dist/leaflet.js" crossorigin="anonymous"><\/script>
<style>*{margin:0;padding:0;box-sizing:border-box}html,body,#map{width:100%;height:100%;overflow:hidden}</style>
</head><body>
<div id="map"></div>
<script>
var markers=${markersJson};
if(markers&&markers.length){
  var map=L.map('map',{zoomControl:false,attributionControl:false});
  L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png',{maxZoom:19}).addTo(map);
  L.control.zoom({position:'bottomright'}).addTo(map);
  var group=[];
  markers.forEach(function(m,i){
    var icon=L.divIcon({className:'',html:'<div style="background:#C8852B;color:#fff;font-size:11px;font-weight:700;padding:2px 7px;border-radius:10px;white-space:nowrap;box-shadow:0 2px 6px rgba(0,0,0,0.25);border:2px solid #fff;text-align:center;">'+(i+1)+'</div>',iconSize:[24,24],iconAnchor:[12,12]});
    var mk=L.marker([m.lat,m.lng],{icon:icon}).addTo(map);
    mk.bindTooltip(m.name,{permanent:true,direction:'top',offset:[0,-14],className:'custom-tip'});
    if(m.place_url)mk.on('click',function(){window.open(m.place_url,'_blank');});
    group.push(mk);
  });
  var fg=L.featureGroup(group);
  map.fitBounds(fg.getBounds().pad(0.15));
}else{
  document.getElementById('map').innerHTML='<div style="display:flex;align-items:center;justify-content:center;height:100%;color:#999;font-size:13px;">검색 결과 없음</div>';
}
<\/script>
<style>.custom-tip{background:#fff;border:1px solid #ddd;border-radius:6px;padding:2px 6px;font-size:10px;font-weight:600;color:#333;box-shadow:0 1px 4px rgba(0,0,0,0.1)}.custom-tip::before{border-top-color:#ddd}</style>
</body></html>`;
  }, [markers]);

  if (!srcdoc || markers.length === 0) return null;

  return (
    <div className="mt-2 rounded-2xl overflow-hidden border border-orange-200 dark:border-orange-800/40" data-testid="kakao-map-embed">
      <iframe
        srcDoc={srcdoc}
        className="w-full border-0"
        style={{ height: 200 }}
        title="카카오맵"
        sandbox="allow-scripts allow-popups allow-same-origin"
        data-testid="kakao-map-container"
      />
    </div>
  );
}

function RestaurantMarkerList({ markers, sortUsed, onSortClick }: { markers: MapMarker[]; sortUsed?: string; onSortClick?: (sortType: 'distance' | 'accuracy') => void }) {
  const currentSort = sortUsed || 'accuracy';
  return (
    <div className="mt-1">
      <KakaoMapEmbed markers={markers} />
      <div className="mt-2 rounded-2xl overflow-hidden border border-orange-200 dark:border-orange-800/40 bg-gradient-to-b from-orange-50 to-white dark:from-orange-950/20 dark:to-[#0B1628]" data-testid="restaurant-marker-list">
        <div className="px-4 pt-3 pb-2 flex items-center justify-between">
          <div className="flex items-center gap-1.5">
            <MapPin className="w-4 h-4 text-orange-500" />
            <span className="text-xs font-bold text-orange-700 dark:text-orange-300 tracking-wide whitespace-nowrap">검색 결과</span>
          </div>
          {onSortClick && (
            <div className="flex items-center gap-2" data-testid="sort-chips">
              <button
                onClick={() => onSortClick('accuracy')}
                className={`px-2.5 py-0.5 rounded-full text-xs font-medium whitespace-nowrap transition-all ${currentSort === 'accuracy' ? 'bg-[#F97316] text-white' : 'bg-white border border-gray-200 text-gray-500 hover:border-orange-300'}`}
                data-testid="sort-chip-accuracy"
              >추천순</button>
              <button
                onClick={() => onSortClick('distance')}
                className={`px-2.5 py-0.5 rounded-full text-xs font-medium whitespace-nowrap transition-all ${currentSort === 'distance' ? 'bg-[#F97316] text-white' : 'bg-white border border-gray-200 text-gray-500 hover:border-orange-300'}`}
                data-testid="sort-chip-distance"
              >가까운순</button>
            </div>
          )}
        </div>
        <div className="px-3 pb-3 flex flex-col gap-2">
          {markers.map((m, i) => (
            <div
              key={`${m.name}-${i}`}
              className="rounded-xl bg-white dark:bg-white/5 border border-gray-100 dark:border-white/10 px-3 py-2 hover:shadow-md transition-shadow"
              data-testid={`card-restaurant-${i}`}
            >
              <div className="flex items-center justify-between gap-2">
                <div className="flex-1 min-w-0 flex items-center gap-1.5">
                  <span className="text-[11px] font-bold text-orange-600 dark:text-orange-400 shrink-0">{i + 1}</span>
                  <span className="text-[13px] font-semibold text-gray-900 dark:text-white truncate">{m.name}</span>
                  {m.category && (
                    <>
                      <span className="text-gray-300 dark:text-gray-600 shrink-0">·</span>
                      <span className="text-[11px] text-gray-500 dark:text-gray-400 truncate shrink-0 max-w-[80px]">{m.category?.split(">").pop()?.trim() || "음식점"}</span>
                    </>
                  )}
                </div>
                {m.distance && (
                  <span className="text-[10px] text-orange-500 font-medium shrink-0 flex items-center gap-0.5 ml-1">
                    <Navigation className="w-2.5 h-2.5" />
                    {parseInt(m.distance) >= 1000
                      ? `${(parseInt(m.distance) / 1000).toFixed(1)}km`
                      : `${m.distance}m`
                    }
                  </span>
                )}
              </div>
              <div className="mt-1 flex items-center justify-between">
                {m.address && (
                  <span className="text-[10px] text-gray-400 dark:text-gray-500 truncate flex-1 mr-2">{m.address}</span>
                )}
                <div className="flex items-center gap-2 shrink-0">
                  {m.phone && (
                    <a href={`tel:${m.phone}`} aria-label="전화 걸기" className="text-gray-400 hover:text-orange-500 transition-colors" data-testid={`link-phone-${i}`}>
                      <Phone className="w-3.5 h-3.5" />
                    </a>
                  )}
                  {m.place_url && (
                    <a href={m.place_url} target="_blank" rel="noopener noreferrer" aria-label="카카오맵에서 보기" className="text-gray-400 hover:text-orange-500 transition-colors" data-testid={`link-map-${i}`}>
                      <MapPin className="w-3.5 h-3.5" />
                    </a>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

function BouncingDots({ label }: { label: string }) {
  return (
    <div className="flex items-center gap-2 py-3" data-testid="typing-indicator">
      <div className="flex items-center gap-1">
        <span className="w-2 h-2 rounded-full bg-muted-foreground/50 animate-bounce [animation-delay:0ms]" />
        <span className="w-2 h-2 rounded-full bg-muted-foreground/50 animate-bounce [animation-delay:150ms]" />
        <span className="w-2 h-2 rounded-full bg-muted-foreground/50 animate-bounce [animation-delay:300ms]" />
      </div>
      <span className="text-xs text-muted-foreground">{label}</span>
    </div>
  );
}

function TypewriterBubble({
  text,
  className,
  onComplete,
  onSkip,
}: {
  text: string;
  className: string;
  onComplete?: () => void;
  onSkip?: () => void;
}) {
  const { displayText, isTyping, skipToEnd } = useTypewriter(text, true, {
    speed: 8,
    chunkSize: 3,
    onComplete,
  });

  const handleClick = () => {
    if (isTyping) {
      skipToEnd();
      onSkip?.();
    }
  };

  return (
    <div
      className={`${className} ${isTyping ? "cursor-pointer" : ""}`}
      onClick={handleClick}
      data-testid="typewriter-bubble"
    >
      <p className="whitespace-pre-wrap break-words [word-break:keep-all]">
        {displayText}
        {isTyping && (
          <span className="inline-block w-0.5 h-4 bg-current animate-pulse ml-0.5 align-text-bottom" />
        )}
      </p>
    </div>
  );
}

interface AreaConfig {
  name: string;
  x: number;
  y: number;
  radius: number;
}

export const AREA_CONFIGS: Record<string, AreaConfig> = {
  'namyeong': { name: '남영동', x: 126.9718, y: 37.5413, radius: 1000 },
  'seoul-station': { name: '서울역', x: 126.9707, y: 37.5547, radius: 1000 },
  'sookdae': { name: '숙대입구', x: 126.9647, y: 37.5458, radius: 1000 },
  'namsan': { name: '남산', x: 126.9810, y: 37.5482, radius: 1000 },
  'yongsan': { name: '용산역', x: 126.9646, y: 37.5299, radius: 1000 },
};

export interface AreaSelection {
  name: string;
  x: number;
  y: number;
  radius: number;
}

interface ChatPanelProps {
  mode: AgentMode;
  brand: BrandType;
  chatMode: ChatMode;
  persona: Persona | null;
  personaId: string | null;
  messages: SimMessage[];
  isLoading: boolean;
  isTyping: boolean;
  isAudioPlaying: boolean;
  typingMessageId: string | null;
  viewingSession: boolean;
  voiceMode: VoiceMode;
  onChatModeChange: (chatMode: ChatMode) => void;
  onPersonaChange: (personaId: string, randomPrompt?: string) => void;
  onStartSimulation: () => void;
  onNextTurn: () => void;
  onSendManualMessage: (text: string, area?: AreaSelection) => void;
  onReset: () => void;
  onTypingComplete: (messageId: string) => void;
  onVoiceModeChange: (mode: VoiceMode) => void;
  onStopAudio: () => void;
  isAudioPaused?: boolean;
  onPauseAudio?: () => void;
  onResumeAudio?: () => void;
  pendingPrompt?: string | null;
  onPendingPromptConsumed?: () => void;
  micDisabled?: boolean;
  activeCard?: string;
  onSelectCard?: (sectionId: string) => void;
  onUnlockAudio?: () => void;
}

export function ChatPanel({
  mode, brand, chatMode, persona, personaId, messages, isLoading, isTyping, isAudioPlaying, typingMessageId,
  viewingSession, voiceMode, onChatModeChange, onPersonaChange, onStartSimulation, onNextTurn, onSendManualMessage, onReset, onTypingComplete, onVoiceModeChange, onStopAudio,
  isAudioPaused, onPauseAudio, onResumeAudio,
  pendingPrompt, onPendingPromptConsumed, micDisabled, activeCard, onSelectCard, onUnlockAudio,
}: ChatPanelProps) {
  const bottomRef = useRef<HTMLDivElement>(null);
  const messagesContainerRef = useRef<HTMLDivElement>(null);
  const mobileBottomRef = useRef<HTMLDivElement>(null);
  const mobileMessagesRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const mobileInputRef = useRef<HTMLInputElement>(null);
  const [inputText, setInputText] = useState("");
  const [mobileInputText, setMobileInputText] = useState("");
  const [quickButtonsExpanded, setQuickButtonsExpanded] = useState(true);
  const [showMobileView, setShowMobileView] = useState(mode === "samsung-ir" || mode === "namyeongdong");
  const [mobileActiveTab, setMobileActiveTab] = useState<"home" | "chat" | "stocks" | "disclosure">("chat");
  const [selectedArea, setSelectedArea] = useState<string>('namyeong');
  const isSamsungIR = mode === "samsung-ir";
  const isNamyeongdong = mode === "namyeongdong";
  const isMobileMode = isSamsungIR || isNamyeongdong;

  const { data: stockSummary } = useQuery<Record<string, string>>({
    queryKey: ["/api/stock-summary"],
    enabled: isSamsungIR,
    staleTime: 5 * 60 * 1000,
    retry: false,
  });


  useEffect(() => {
    if (!isMobileMode) setQuickButtonsExpanded(true);
  }, [isMobileMode]);

  useEffect(() => {
    if (pendingPrompt) {
      setInputText(pendingPrompt);
      onPendingPromptConsumed?.();
    }
  }, [pendingPrompt, onPendingPromptConsumed]);

  const sendWithArea = useCallback((text: string) => {
    if (isNamyeongdong) {
      const area = AREA_CONFIGS[selectedArea];
      onSendManualMessage(text, area);
    } else {
      onSendManualMessage(text);
    }
  }, [isNamyeongdong, selectedArea, onSendManualMessage]);

  const handleSttResult = useCallback((text: string) => {
    if (text.trim()) {
      setMobileActiveTab("chat");
      sendWithArea(text.trim());
    }
  }, [sendWithArea]);

  const handleBeforeRecordingStart = useCallback(async () => {
    onStopAudio();
  }, [onStopAudio]);

  const {
    isRecording,
    isTranscribing,
    error: sttError,
    isSupported: isSttSupported,
    startRecording,
    stopAndSend,
    cancelRecording,
  } = useAudioRecorder({
    onBeforeStart: handleBeforeRecordingStart,
    onResult: handleSttResult,
  });

  useEffect(() => {
    if (micDisabled && isRecording) {
      cancelRecording();
    }
  }, [micDisabled, isRecording, cancelRecording]);

  useEffect(() => {
    const container = messagesContainerRef.current;
    if (container) {
      requestAnimationFrame(() => {
        container.scrollTo({ top: container.scrollHeight, behavior: "smooth" });
      });
    }
  }, [messages, isLoading, isTyping]);

  useEffect(() => {
    const container = mobileMessagesRef.current;
    if (container) {
      requestAnimationFrame(() => {
        container.scrollTo({ top: container.scrollHeight, behavior: "smooth" });
      });
    }
  }, [messages, isLoading, isTyping, showMobileView]);

  const handleMobileSend = () => {
    const trimmed = mobileInputText.trim();
    if (!trimmed || isLoading || isTyping) return;
    sendWithArea(trimmed);
    setMobileInputText("");
  };

  const handleMobileKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleMobileSend();
    }
  };

  const getModeLabel = () => {
    if (mode === "career") return "커리어 아틀라스";
    if (mode === "conference") return "컨퍼런스 아틀라스";
    return brand === "kaim" ? "대한내과학회 아틀라스" : brand === "kleannara" ? "깨끗한나라 아틀라스" : "브랜드 아틀라스";
  };

  const modeLabel = getModeLabel();
  const modeColor = mode === "brand" ? "text-chart-1" : "text-chart-4";
  const modeBg = mode === "brand" ? "bg-chart-1/10" : "bg-chart-4/10";

  const hasMessages = messages.length > 0;
  const isAgentSpeaking = isAudioPlaying && voiceMode === "voice";
  const isBusy = isLoading || isTyping || isAgentSpeaking;

  const getLogo = () => {
    if (mode === "samsung-ir") return samsungIRLogo;
    if (mode === "namyeongdong") return aidangilLogo;
    if (mode === "career") return careerLogo;
    if (mode === "clevel") return kleannaraLogo;
    if (mode === "brand" && brand === "kleannara") return kleannaraLogo;
    if (mode === "brand" && brand === "kaim") return kaimLogo;
    return brandLogo;
  };

  const handleSend = () => {
    const trimmed = inputText.trim();
    if (!trimmed || isLoading) return;
    if (isAgentSpeaking) {
      onStopAudio();
    }
    sendWithArea(trimmed);
    setInputText("");
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  const handleMicClick = () => {
    if (isRecording) {
      stopAndSend();
      return;
    }
    if (isTranscribing) return;
    if (micDisabled) return;
    if (isLoading || isTyping) return;
    onUnlockAudio?.();
    startRecording();
  };

  const getClientLabel = () => {
    if (chatMode === "manual") return "나 (직접 상담)";
    return mode === "clevel" ? "회장실" : mode === "conference" ? "AI 원우" : mode === "samsung-ir" ? "AI 주주" : mode === "namyeongdong" ? "나" : "AI 고객";
  };

  const getEmptyStateContent = () => {
    if (chatMode === "manual") {
      return {
        title: "직접 상담 모드",
        description: isNamyeongdong
          ? "AI단길이 곧 인사를 건넵니다. 맛집을 찾아드릴게요!"
          : isSamsungIR
          ? "IR 아틀라스가 곧 인사를 건넵니다. 잠시만 기다려주세요."
          : "아틀라스 AI 비서가 곧 인사를 건넵니다. 잠시만 기다려주세요.",
      };
    }
    return {
      title: "AI 자동 시뮬레이션",
      description: persona
        ? isSamsungIR
          ? `"${persona.name}" 페르소나로 AI 주주와 IR 아틀라스의 자동 대화를 시작합니다.\n아래 버튼을 클릭하세요.`
          : `"${persona.name}" 페르소나로 AI 원우와 AI 비서의 자동 대화를 시작합니다.\n아래 버튼을 클릭하세요.`
        : "먼저 페르소나를 선택해주세요.",
    };
  };

  const emptyState = getEmptyStateContent();

  const stripCardTags = (text: string): string => {
    return text
      .replace(/\[CARD:[^\]]+\]/g, "")
      .replace(/\[SUGGEST:.+?:\w+\]/g, "")
      .trim();
  };

  const renderMessageContent = (msg: SimMessage) => {
    const isConference = mode === "conference";
    const bubbleClass = `rounded-md px-3 py-2 text-sm leading-relaxed ${
      msg.role === "client" ? "bg-muted" : isConference ? "bg-[#2E9E5A] text-white" : isNamyeongdong ? "bg-[#C8852B] text-white" : isSamsungIR ? "bg-[#1428A0] text-white" : "bg-[#749a2b] text-white"
    }`;

    const rawContent = isConference ? stripCardTags(msg.content) : msg.content;

    if (typingMessageId === msg.id) {
      return (
        <TypewriterBubble
          text={cleanMarkdown(rawContent)}
          className={bubbleClass}
          onComplete={() => onTypingComplete(msg.id)}
        />
      );
    }

    const fadeClass = msg.fadeIn ? "animate-in fade-in duration-300" : "";
    const displayContent = msg.role === "atlas" ? formatPlainToMarkdown(rawContent) : rawContent;

    return (
      <>
        <div className={`${bubbleClass} ${fadeClass}`}>
          <div className="whitespace-pre-wrap break-words [word-break:keep-all]">{renderSimpleMarkdown(displayContent)}</div>
        </div>
        {isConference && msg.role === "atlas" && msg.suggestChips && msg.suggestChips.length > 0 && (
          <div className="flex flex-wrap gap-1.5 mt-1.5" data-testid="suggest-chips">
            {msg.suggestChips.map((chip) => (
              <button
                key={chip.cardId}
                onClick={() => onSelectCard?.(chip.cardId)}
                className="inline-flex items-center gap-1 px-3 py-1.5 text-xs font-medium rounded-full border transition-all hover:scale-[1.02] active:scale-[0.98]"
                style={{
                  borderColor: "#2E9E5A",
                  color: "#2E9E5A",
                  background: "rgba(46,158,90,0.06)",
                }}
                data-testid={`suggest-chip-${chip.cardId}`}
              >
                <span className="text-[11px]">📄</span>
                {chip.label}
              </button>
            ))}
          </div>
        )}
      </>
    );
  };

  const renderManualInput = () => {
    if (voiceMode === "voice" && chatMode === "manual") {
      return (
        <div className="py-3 sm:py-4 px-3 sm:px-4">
          <div className="flex flex-col items-center gap-2 sm:gap-3">
            <div className="flex items-center gap-4">
              {renderVoiceSwitcher()}
              <button
                onClick={handleMicClick}
                disabled={(isLoading && !isRecording) || isTranscribing}
                data-testid="button-mic-record"
                className={`
                  relative w-16 h-16 sm:w-20 sm:h-20 rounded-full flex items-center justify-center transition-all duration-300
                  shadow-lg hover:scale-105
                  ${isRecording
                    ? "bg-red-500 text-white hover:bg-red-600 shadow-red-500/30 cursor-pointer"
                    : isTranscribing
                    ? "bg-blue-500 text-white shadow-blue-500/30 cursor-wait"
                    : "bg-blue-600 text-white hover:bg-blue-700 shadow-blue-600/30 cursor-pointer"
                  }
                `}
              >
                {isRecording ? (
                  <Send className="w-6 h-6 sm:w-8 sm:h-8" />
                ) : isTranscribing ? (
                  <Loader2 className="w-6 h-6 sm:w-8 sm:h-8 animate-spin" />
                ) : (
                  <Mic className="w-6 h-6 sm:w-8 sm:h-8" />
                )}
                {isRecording && (
                  <>
                    <span className="absolute inset-0 rounded-full border-2 border-red-400 animate-ping opacity-40" />
                    <span className="absolute inset-[-6px] rounded-full border-2 border-red-300 animate-pulse opacity-30" />
                  </>
                )}
                {isAgentSpeaking && !isRecording && !isTranscribing && (
                  <span className="absolute inset-[-4px] rounded-full border-2 border-amber-400 animate-pulse opacity-40" />
                )}
                {isInitState && !isRecording && !isTranscribing && !isAgentSpeaking && (
                  <>
                    <span className="absolute inset-0 rounded-full bg-blue-400 animate-ping opacity-20" />
                    <span className="absolute inset-[-4px] rounded-full border-2 border-blue-300 animate-pulse opacity-40" />
                  </>
                )}
              </button>
            </div>

            {isRecording ? (
              <div className="w-full max-w-xs sm:max-w-sm rounded-xl bg-red-50 dark:bg-red-950/30 border border-red-200 dark:border-red-800 px-3 sm:px-4 py-2.5 sm:py-3" data-testid="status-recording">
                <div className="flex items-center gap-2 justify-center">
                  <span className="w-2 h-2 sm:w-2.5 sm:h-2.5 rounded-full bg-red-500 animate-pulse" />
                  <span className="text-xs sm:text-sm text-red-600 dark:text-red-400 font-medium">🎤 이야기를 듣고 있습니다...</span>
                </div>
                <p className="text-[10px] sm:text-xs text-red-400 dark:text-red-500 text-center mt-1.5">버튼을 다시 누르면 전송됩니다</p>
              </div>
            ) : isTranscribing ? (
              <div className="w-full max-w-xs sm:max-w-sm rounded-xl bg-blue-50 dark:bg-blue-950/30 border border-blue-200 dark:border-blue-800 px-3 sm:px-4 py-2.5 sm:py-3" data-testid="status-transcribing">
                <div className="flex items-center gap-2 justify-center">
                  <Loader2 className="w-3 h-3 sm:w-4 sm:h-4 text-blue-500 animate-spin" />
                  <span className="text-xs sm:text-sm text-blue-600 dark:text-blue-400 font-medium">⏳ 텍스트로 변환하고 있습니다...</span>
                </div>
                <p className="text-[10px] sm:text-xs text-blue-400 dark:text-blue-500 text-center mt-1.5">잠시만 기다려 주세요</p>
              </div>
            ) : isAgentSpeaking ? (
              <div className="text-center">
                <span className="text-xs sm:text-sm text-amber-500 font-medium" data-testid="text-agent-speaking">
                  비서가 말하는 중... (눌러서 끊기)
                </span>
              </div>
            ) : (isLoading || isTyping) ? (
              <div className="text-center">
                <span className="text-xs sm:text-sm text-muted-foreground">응답 대기 중...</span>
              </div>
            ) : (
              <div className="text-center">
                <span className="text-xs sm:text-sm text-muted-foreground">🎤 마이크를 눌러서 말씀하세요</span>
              </div>
            )}

            {sttError && (
              <p className="text-[10px] sm:text-xs text-destructive text-center max-w-[280px]" data-testid="text-stt-error">
                {sttError}
              </p>
            )}
          </div>
        </div>
      );
    }

    const quickQuestions = isNamyeongdong ? [
      { label: "오늘 점심", text: "오늘 점심 뭐 먹을까? 추천해줘" },
      { label: "카페 추천", text: "근처 분위기 좋은 카페 알려줘" },
      { label: "오늘 날씨", text: "오늘 날씨 어때? 날씨에 맞는 음식 추천해줘" },
      { label: "회식 장소", text: "회식하기 좋은 곳 추천해줘" },
    ] : [
      { label: "현재 주가", text: "삼성전자 현재 주가를 알려주세요" },
      { label: "배당 정보", text: "삼성전자 배당이 얼마인지 알려주세요" },
      { label: "최근 공시", text: "최근 주요 공시 내용을 알려주세요" },
      { label: "IR 연락처", text: "IR 담당자와 통화하고 싶습니다" },
    ];

    return (
      <div className="p-2 sm:p-4 space-y-2">
        {isMobileMode && (
          <div data-testid="quick-questions-area">
            {quickButtonsExpanded ? (
              <div className="flex flex-wrap gap-1.5">
                {quickQuestions.map((q) => (
                  <button
                    key={q.label}
                    onClick={() => {
                      sendWithArea(q.text);
                    }}
                    disabled={isLoading || isTyping}
                    className={`px-2.5 py-1 rounded-full text-[11px] font-medium border transition-colors disabled:opacity-40 ${
                      isNamyeongdong
                        ? "border-[#C8852B]/30 text-[#A66B1F] bg-[#C8852B]/5 hover:bg-[#C8852B]/10"
                        : "border-[#1428A0]/30 text-[#1428A0] dark:text-[#3B5BDB] dark:border-[#3B5BDB]/30 bg-[#1428A0]/5 dark:bg-[#3B5BDB]/10 hover:bg-[#1428A0]/10 dark:hover:bg-[#3B5BDB]/20"
                    }`}
                    data-testid={`button-quick-${q.label}`}
                  >
                    {q.label}
                  </button>
                ))}
                {messages.length > 0 && (
                  <button
                    onClick={() => setQuickButtonsExpanded(false)}
                    className="flex items-center gap-0.5 px-2 py-1 rounded-full text-[11px] text-muted-foreground hover:text-foreground transition-colors"
                    data-testid="button-collapse-quick"
                  >
                    <ChevronUp className="w-3 h-3" />
                    접기
                  </button>
                )}
              </div>
            ) : (
              <button
                onClick={() => setQuickButtonsExpanded(true)}
                className="flex items-center gap-1 text-[11px] text-muted-foreground hover:text-foreground transition-colors"
                data-testid="button-expand-quick"
              >
                <ChevronDown className="w-3 h-3" />
                빠른 질문
              </button>
            )}
          </div>
        )}
        <div className="flex items-center gap-2">
          {renderVoiceSwitcher()}
          <input
            ref={inputRef}
            type="text"
            value={inputText}
            onChange={(e) => setInputText(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder="메시지를 입력하세요..."
            disabled={isLoading || isTyping}
            className="flex-1 px-3 py-2 text-sm rounded-md border bg-background focus:outline-none focus:ring-2 focus:ring-ring disabled:opacity-50"
            data-testid="input-manual-message"
          />
          <Button
            onClick={handleSend}
            disabled={!inputText.trim() || isLoading || isTyping}
            size="icon"
            className="bg-[#1d3558]"
            data-testid="button-send-manual"
          >
            {(isLoading || isTyping) ? (
              <Loader2 className="w-4 h-4 animate-spin" />
            ) : (
              <Send className="w-4 h-4" />
            )}
          </Button>
        </div>
      </div>
    );
  };

  const isInitState = activeCard === "hero" && mode === "conference";

  const renderVoiceSwitcher = () => (
    <div className={`flex items-center gap-0.5 p-0.5 rounded-md shrink-0 ${mode === "clevel" ? "exec-switcher-bg" : "bg-muted"}`} data-testid="voice-mode-switcher">
      <button
        onClick={() => onVoiceModeChange("voice")}
        data-testid="button-voice-mode-voice"
        className={`
          flex items-center gap-0.5 px-1.5 py-1 rounded text-[10px] font-medium transition-all duration-200 whitespace-nowrap
          ${voiceMode === "voice"
            ? "bg-[#1d3558] text-white shadow-sm"
            : "text-muted-foreground hover:text-foreground"
          }
        `}
      >
        <Mic className="w-3 h-3" />
      </button>
      <button
        onClick={() => onVoiceModeChange("text")}
        data-testid="button-voice-mode-text"
        className={`
          flex items-center gap-0.5 px-1.5 py-1 rounded text-[10px] font-medium transition-all duration-200 whitespace-nowrap
          ${voiceMode === "text"
            ? "bg-[#1d3558] text-white shadow-sm"
            : "text-muted-foreground hover:text-foreground"
          }
        `}
      >
        <MessageSquareText className="w-3 h-3" />
      </button>
    </div>
  );

  const isClevelMode = mode === "clevel";
  const isConferenceMode = mode === "conference";

  return (
    <div className={`flex flex-col h-full ${isClevelMode ? "exec-bg" : ""}`} data-testid="chat-panel">
      <div className={`flex items-center justify-between gap-1 sm:gap-2 px-2 sm:px-4 shrink-0 ${isClevelMode ? "h-auto min-h-[52px] sm:h-[60px] py-1.5 sm:py-0 exec-border-subtle border-b" : "h-auto min-h-[50px] sm:h-[57px] py-1.5 sm:py-0 border-b"}`}>
        <div className="flex items-center gap-1.5 sm:gap-2 min-w-0 overflow-x-auto">
          {mode !== "conference" && (
            <>
              <img
                src={getLogo()}
                alt={modeLabel}
                className={`w-auto shrink-0 object-contain ${
                  mode === "samsung-ir" || mode === "namyeongdong"
                    ? "h-[26px] sm:h-[34px] rounded"
                    : `h-7 sm:h-10 ${mode === "brand" && brand !== "kleannara" && brand !== "kaim" ? "dark:invert" : ""}`
                }`}
                data-testid="img-mode-logo"
              />
              {(mode === "samsung-ir" || mode === "namyeongdong") && (
                <div className="h-4 w-px bg-border/60 shrink-0 mx-0.5" />
              )}
            </>
          )}
          {!isConferenceMode && (
            <div className={`flex items-center gap-0.5 sm:gap-1 p-0.5 rounded-md shrink-0 ${isClevelMode ? "exec-switcher-bg" : "bg-muted"}`} data-testid="chat-mode-switcher">
              <button
                onClick={() => onChatModeChange("auto")}
                data-testid="button-chat-mode-auto"
                className={`
                  px-1.5 sm:px-3 py-1 sm:py-1.5 rounded text-[10px] sm:text-xs font-medium transition-all duration-200 whitespace-nowrap
                  ${chatMode === "auto"
                    ? isClevelMode ? "exec-switcher-active shadow-sm" : "bg-background text-foreground shadow-sm"
                    : isClevelMode ? "exec-switcher-inactive opacity-60 hover:opacity-100" : "text-muted-foreground hover:text-foreground"
                  }
                `}
              >AI 훈련실</button>
              <button
                onClick={() => onChatModeChange("manual")}
                data-testid="button-chat-mode-manual"
                className={`
                  px-1.5 sm:px-3 py-1 sm:py-1.5 rounded text-[10px] sm:text-xs font-medium transition-all duration-200 whitespace-nowrap
                  ${chatMode === "manual"
                    ? isClevelMode ? "exec-switcher-active shadow-sm" : "bg-background text-foreground shadow-sm"
                    : isClevelMode ? "exec-switcher-inactive opacity-60 hover:opacity-100" : "text-muted-foreground hover:text-foreground"
                  }
                `}
              >직접 질의</button>
            </div>
          )}
          {isMobileMode && !isConferenceMode && (
            <button
              onClick={() => { onUnlockAudio?.(); setShowMobileView(true); }}
              data-testid="button-mobile-view"
              className={`flex items-center gap-1 px-1.5 sm:px-2.5 py-1 sm:py-1.5 rounded text-[10px] sm:text-xs font-medium transition-all duration-200 whitespace-nowrap border ${
                isNamyeongdong
                  ? "bg-[#C8852B]/10 text-[#A66B1F] hover:bg-[#C8852B]/20 border-[#C8852B]/20"
                  : "bg-[#1428A0]/10 text-[#1428A0] dark:bg-[#3B5BDB]/20 dark:text-[#3B5BDB] hover:bg-[#1428A0]/20 dark:hover:bg-[#3B5BDB]/30 border-[#1428A0]/20 dark:border-[#3B5BDB]/30"
              }`}
            >
              <Smartphone className="w-3 h-3" />
              <span className="hidden sm:inline">모바일</span>
            </button>
          )}
        </div>
        <div className="flex items-center gap-1 sm:gap-1.5 shrink-0">
          {isMobileMode ? (
            <button
              onClick={() => {
                if (window.confirm("새 대화를 시작하시겠습니까?\n현재 대화 내용이 모두 초기화됩니다.")) {
                  onReset();
                  setQuickButtonsExpanded(true);
                }
              }}
              className="flex items-center gap-1 px-2 py-1.5 rounded-md text-xs font-medium text-muted-foreground hover:text-foreground hover:bg-muted transition-colors"
              data-testid="button-reset-chat"
            >
              <RefreshCw className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">새 대화</span>
            </button>
          ) : (
            <Button
              size="icon"
              variant="ghost"
              onClick={onReset}
              data-testid="button-reset-chat"
            >
              <RotateCcw className="w-4 h-4" />
            </Button>
          )}
        </div>
      </div>
      {isSamsungIR && stockSummary && !stockSummary.error && (() => {
        const isUp = stockSummary.change?.startsWith("+");
        const isDown = stockSummary.change?.startsWith("-");
        const priceColor = isUp ? "text-red-600 dark:text-red-400" : isDown ? "text-blue-600 dark:text-blue-400" : "text-foreground";
        const TrendIcon = isUp ? TrendingUp : isDown ? TrendingDown : null;
        return (
          <div className="flex items-center gap-3 px-3 py-2 bg-blue-50/60 dark:bg-[#16213E]/80 border-b border-blue-100 dark:border-blue-900/40 text-xs shrink-0 overflow-x-auto" data-testid="card-stock-summary">
            <span className="font-semibold text-[#1428A0] dark:text-[#3B5BDB] shrink-0">삼성전자</span>
            <div className="flex items-center gap-1 shrink-0">
              {TrendIcon && <TrendIcon className={`w-3 h-3 ${priceColor}`} />}
              <span className={`font-bold ${priceColor}`}>{stockSummary.current_price}원</span>
              <span className={`${priceColor} opacity-80`}>{stockSummary.change_rate}</span>
            </div>
            <div className="flex items-center gap-1 text-muted-foreground shrink-0">
              <span>시총</span>
              <span className="font-medium text-foreground">{stockSummary.market_cap}</span>
            </div>
            {stockSummary.exhaustion_rate && (
              <div className="flex items-center gap-1 text-muted-foreground shrink-0">
                <span>외국인</span>
                <span className="font-medium text-foreground">{stockSummary.exhaustion_rate}</span>
              </div>
            )}
            <span className="text-muted-foreground/60 shrink-0 ml-auto">
              {stockSummary.market_status && stockSummary.market_status !== "장중"
                ? stockSummary.market_status
                : stockSummary.as_of?.replace(/^[\d.\s]+/, "").trim() ?? ""}
              {stockSummary.market_status === "장중" ? " 기준" : ""}
            </span>
          </div>
        );
      })()}
      <div ref={messagesContainerRef} className="flex-1 overflow-y-auto p-2 sm:p-4">
        {messages.length === 0 && !isLoading && !isTyping ? (
          <div className="flex flex-col items-center justify-center h-full min-h-[200px] sm:min-h-[300px] text-center gap-3">
            <div className={`w-12 h-12 sm:w-14 sm:h-14 rounded-full flex items-center justify-center ${isNamyeongdong ? "bg-[#C8852B]/10" : isSamsungIR ? "bg-[#1428A0]/10" : "bg-muted"}`}>
              <Bot className={`w-6 h-6 sm:w-7 sm:h-7 ${isNamyeongdong ? "text-[#C8852B]" : isSamsungIR ? "text-[#1428A0]" : modeColor}`} />
            </div>
            <div>
              <h3 className="font-medium text-xs sm:text-sm">{emptyState.title}</h3>
              <p className="text-[11px] sm:text-xs text-muted-foreground mt-1 max-w-[280px] whitespace-pre-line">
                {emptyState.description}
              </p>
            </div>
          </div>
        ) : (
          <div className="space-y-4">
            {messages.map((msg) => (
              <div
                key={msg.id}
                className={`flex gap-2 sm:gap-3 ${msg.role === "client" ? "" : "flex-row-reverse"}`}
                data-testid={`chat-message-${msg.id}`}
              >
                <div className={`
                  w-6 h-6 sm:w-8 sm:h-8 rounded-full flex items-center justify-center shrink-0
                  ${msg.role === "client" ? "bg-destructive/10" : isNamyeongdong ? "bg-[#C8852B]/10" : isSamsungIR ? "bg-[#1428A0]/10" : "bg-[#749a2b]/10"}
                `}>
                  {msg.role === "client" ? (
                    <User className="w-3 h-3 sm:w-4 sm:h-4 text-destructive" />
                  ) : (
                    <Bot className={`w-3 h-3 sm:w-4 sm:h-4 ${isNamyeongdong ? "text-[#C8852B]" : isSamsungIR ? "text-[#1428A0]" : "text-[#749a2b]"}`} />
                  )}
                </div>
                <div className="max-w-[85%] sm:max-w-[80%]">
                  <div className={`flex items-center gap-1.5 mb-1 ${msg.role === "client" ? "" : "flex-row-reverse"}`}>
                    <span className={`text-xs font-bold uppercase tracking-wider ${
                      msg.role === "client" ? "text-destructive/70" : isNamyeongdong ? "text-[#C8852B] opacity-70" : isSamsungIR ? "text-[#1428A0] opacity-70" : "text-[#749a2b] opacity-70"
                    }`}>
                      {msg.role === "client" ? getClientLabel() : (isConferenceMode ? "AI 비서" : isNamyeongdong ? "AI단길" : "아틀라스")}
                    </span>
                    {msg.role === "atlas" && msg.functionCalling && (
                      <span className={`text-[10px] font-semibold px-1.5 py-0.5 rounded border shrink-0 ${isNamyeongdong ? "bg-[#C8852B]/10 text-[#A66B1F] border-[#C8852B]/20" : "bg-[#1428A0]/10 text-[#1428A0] dark:bg-[#1428A0]/20 dark:text-blue-300 border-[#1428A0]/20"}`} data-testid="badge-realtime">
                        {isNamyeongdong ? "카카오맵" : "실시간"}
                      </span>
                    )}
                  </div>
                  {renderMessageContent(msg)}
                </div>
              </div>
            ))}
            {isLoading && (
              <div className="flex justify-center">
                <BouncingDots label={voiceMode === "voice" ? "AI 응답 및 음성 생성 중..." : "AI 응답 생성 중..."} />
              </div>
            )}
            <div ref={bottomRef} />
          </div>
        )}
      </div>
      <div className={mode === "clevel" || isConferenceMode ? "" : "border-t"}>
        {chatMode === "auto" ? (
          mode === "clevel" || isConferenceMode ? (
            <div className={`flex flex-wrap items-center gap-1.5 sm:gap-2 px-2 sm:px-4 py-2 sm:py-2.5 border-t ${isConferenceMode ? "border-[#2E9E5A]/20" : "exec-border-subtle"}`} data-testid="auto-control-bar">
              {renderVoiceSwitcher()}
              {!viewingSession && (
                <PersonaSelector
                  mode={mode}
                  brand={brand}
                  selectedPersonaId={personaId}
                  onPersonaChange={onPersonaChange}
                />
              )}
              <div className="shrink-0 ml-auto flex items-center gap-2">
                {hasMessages && (isAudioPlaying || isAudioPaused) && (
                  <button
                    onClick={isAudioPaused ? onResumeAudio : onPauseAudio}
                    className={`text-[12px] px-3 py-1.5 rounded-md border transition-colors ${isConferenceMode ? "border-[#2E9E5A]/30 hover:bg-[#2E9E5A]/10 text-foreground" : "exec-border-subtle hover:bg-[hsl(var(--exec-surface))]"}`}
                    style={isConferenceMode ? undefined : { color: "hsl(var(--exec-text-primary))" }}
                    data-testid="button-pause-resume"
                  >
                    {isAudioPaused ? "계속 듣기" : "일시정지"}
                  </button>
                )}
                {hasMessages && (
                  <button
                    onClick={onReset}
                    className={`text-[12px] px-3 py-1.5 rounded-md border transition-colors ${isConferenceMode ? "border-[#2E9E5A]/30 hover:bg-[#2E9E5A]/10 text-muted-foreground" : "exec-border-subtle hover:bg-[hsl(var(--exec-surface))]"}`}
                    style={isConferenceMode ? undefined : { color: "hsl(var(--exec-text-muted))" }}
                    data-testid="button-reset-simulation"
                  >
                    초기화
                  </button>
                )}
                {!hasMessages ? (
                  <button
                    onClick={onStartSimulation}
                    disabled={!persona || isBusy || isAgentSpeaking}
                    className={`flex items-center gap-1.5 text-[13px] px-4 py-2 rounded-md font-medium transition-colors disabled:opacity-50 ${isConferenceMode ? "bg-[#2E9E5A] text-white hover:bg-[#258A4E]" : "exec-btn-primary"}`}
                    data-testid="button-start-simulation"
                  >
                    {isLoading ? (
                      <Loader2 className="w-3.5 h-3.5 animate-spin" />
                    ) : (
                      <Play className="w-3.5 h-3.5" />
                    )}
                    시작
                  </button>
                ) : (
                  <button
                    onClick={onNextTurn}
                    disabled={!persona || isBusy || isAgentSpeaking}
                    className={`flex items-center gap-1.5 text-[13px] px-4 py-2 rounded-md font-medium transition-colors disabled:opacity-50 ${isConferenceMode ? "bg-[#2E9E5A] text-white hover:bg-[#258A4E]" : "exec-btn-primary"}`}
                    data-testid="button-next-turn"
                  >
                    {isLoading ? (
                      <Loader2 className="w-3.5 h-3.5 animate-spin" />
                    ) : isAgentSpeaking ? (
                      <Loader2 className="w-3.5 h-3.5 animate-spin" />
                    ) : (
                      <SkipForward className="w-3.5 h-3.5" />
                    )}
                    {isAgentSpeaking ? "재생 중" : "다음 턴"}
                  </button>
                )}
              </div>
            </div>
          ) : (
            <div className="flex items-center gap-3 px-4 py-3 bg-muted/40 border-b" data-testid="auto-control-bar">
              {renderVoiceSwitcher()}
              {!viewingSession && (
                <PersonaSelector
                  mode={mode}
                  brand={brand}
                  selectedPersonaId={personaId}
                  onPersonaChange={onPersonaChange}
                />
              )}
              <div className="shrink-0">
                {!hasMessages ? (
                  <Button
                    onClick={onStartSimulation}
                    disabled={!persona || isBusy || isAgentSpeaking}
                    className="gap-2"
                    data-testid="button-start-simulation"
                  >
                    {isLoading ? (
                      <Loader2 className="w-4 h-4 animate-spin" />
                    ) : (
                      <Play className="w-4 h-4" />
                    )}
                    시뮬레이션 시작
                  </Button>
                ) : (
                  <Button
                    onClick={onNextTurn}
                    disabled={!persona || isBusy || isAgentSpeaking}
                    className="gap-2"
                    data-testid="button-next-turn"
                  >
                    {isLoading ? (
                      <Loader2 className="w-4 h-4 animate-spin" />
                    ) : isAgentSpeaking ? (
                      <Loader2 className="w-4 h-4 animate-spin" />
                    ) : (
                      <SkipForward className="w-4 h-4" />
                    )}
                    {isAgentSpeaking ? "음성 재생 중..." : "다음 턴 진행"}
                  </Button>
                )}
              </div>
            </div>
          )
        ) : (
          renderManualInput()
        )}
      </div>
      <p className="text-[8px] sm:text-[11px] text-gray-400 dark:text-gray-500 text-center py-1 sm:py-1.5 px-2 sm:px-4" data-testid="text-footer-notice" style={{ fontSize: isMobileMode ? "11px" : undefined, color: "#999" }}>
        {isNamyeongdong
          ? "AI단길은 카카오맵 데이터 기반 맛집 안내 서비스입니다. 실제 영업 상태와 다를 수 있습니다."
          : isSamsungIR
          ? "본 AI는 공시 자료 기반 안내 서비스이며, 투자 권유가 아닙니다. 투자 판단의 책임은 투자자 본인에게 있습니다."
          : "※ 본 시스템의 모든 상담 결과와 평가는 AI 응답 품질 개선을 위한 제한적 학습 데이터로만 안전하게 활용됩니다."}
      </p>

      {showMobileView && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-sm"
          data-testid="mobile-view-overlay"
          onClick={(e) => { if (e.target === e.currentTarget) setShowMobileView(false); }}
        >
          <div
            className="relative flex flex-col bg-[#F2F4F8] rounded-[38px] shadow-2xl overflow-hidden"
            style={{ width: 390, height: 780, border: "10px solid #1a1a2e", boxShadow: "0 0 0 2px #333, 0 30px 80px rgba(0,0,0,0.6)" }}
            data-testid="mobile-phone-frame"
          >
            <div className="absolute top-0 left-1/2 -translate-x-1/2 w-28 h-7 bg-[#1a1a2e] rounded-b-2xl z-10 flex items-center justify-center">
              <div className="w-16 h-1.5 bg-[#333] rounded-full" />
            </div>

            <div className={`${isNamyeongdong ? "bg-gradient-to-r from-[#C8852B] to-[#D9A04E]" : "bg-[#1428A0]"} pt-8 pb-3 px-4 shrink-0`}>
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  {isNamyeongdong ? (
                    <>
                      <img src={aidangilLogo} alt="AI단길" className="h-10 object-contain rounded-lg" />
                      <span className="text-white font-bold text-[15px]">AI단길</span>
                    </>
                  ) : (
                    <img src={samsungMobileLogo} alt="Samsung IR" className="h-7 object-contain rounded" />
                  )}
                </div>
                <div className="flex items-center gap-3">
                  <Search className="w-4 h-4 text-white/80" />
                  <button onClick={() => setShowMobileView(false)} data-testid="button-close-mobile-view">
                    <X className="w-4 h-4 text-white/80" />
                  </button>
                </div>
              </div>
              {isNamyeongdong ? null : (
                stockSummary && !stockSummary.error && (
                  <div className="mt-2.5 flex items-center gap-2">
                    <span className="text-white/60 text-[11px]">삼성전자</span>
                    <span className="text-white font-bold text-[13px]">{stockSummary.current_price}원</span>
                    <span className={`text-[11px] font-medium ${stockSummary.change?.startsWith("+") ? "text-red-300" : stockSummary.change?.startsWith("-") ? "text-blue-300" : "text-white/60"}`}>
                      {stockSummary.change_rate}
                    </span>
                    <span className="ml-auto text-white/40 text-[10px]">{stockSummary.as_of_spoken ?? stockSummary.market_status}</span>
                  </div>
                )
              )}
            </div>

            <div className={`${isNamyeongdong ? "bg-[#FFF8F0]" : "bg-[#E8EBF2]"} px-4 py-1.5 shrink-0`}>
              <p className={`text-[10px] text-center ${isNamyeongdong ? "text-[#A66B1F]/60" : "text-[#1428A0]/60"}`}>{isNamyeongdong ? "남영동 · 서울역 · 숙대입구 · 남산 · 용산 맛집·날씨 가이드" : "IR 아틀라스 · 삼성전자 투자자관계"}</p>
            </div>

            {mobileActiveTab === "home" ? (
              <div className="flex-1 overflow-y-auto px-4 py-4 space-y-4" data-testid="mobile-home-tab">
                {isNamyeongdong ? (
                  <>
                    <div className="bg-gradient-to-br from-[#C8852B] to-[#D9A04E] rounded-2xl p-4 text-white">
                      <div className="flex items-end gap-2">
                        <span className="text-xl font-bold">AI단길</span>
                      </div>
                      <div className="flex gap-3 mt-2 text-[11px] text-white/70">
                        <span>카카오맵 실시간 검색</span>
                      </div>
                    </div>
                    <div>
                      <p className="text-[11px] font-semibold text-gray-500 mb-2 uppercase tracking-wide">빠른 질문</p>
                      <div className="grid grid-cols-2 gap-2">
                        {[
                          { label: "오늘 점심", icon: <Clock className="w-4 h-4" />, text: "오늘 점심 뭐 먹을까? 추천해줘" },
                          { label: "카페 추천", icon: <Coffee className="w-4 h-4" />, text: `${AREA_CONFIGS[selectedArea].name} 근처 분위기 좋은 카페 알려줘` },
                          { label: "오늘 날씨", icon: <CloudSun className="w-4 h-4" />, text: "오늘 날씨 어때? 날씨에 맞는 음식 추천해줘" },
                          { label: "회식 장소", icon: <Users className="w-4 h-4" />, text: `${AREA_CONFIGS[selectedArea].name} 근처 회식하기 좋은 곳 추천해줘` },
                        ].map((item) => (
                          <button
                            key={item.label}
                            onClick={() => { sendWithArea(item.text); setMobileActiveTab("chat"); }}
                            disabled={isLoading || isTyping}
                            className="flex items-center gap-2 bg-white rounded-xl px-3 py-3 text-left shadow-sm border border-gray-100 hover:border-[#C8852B]/30 hover:bg-amber-50/50 transition-all disabled:opacity-40"
                            data-testid={`mobile-home-quick-${item.label}`}
                          >
                            <span className="text-[#C8852B]">{item.icon}</span>
                            <span className="text-[12px] font-medium text-gray-700">{item.label}</span>
                          </button>
                        ))}
                      </div>
                    </div>
                    <div className="bg-white rounded-2xl p-4 shadow-sm border border-gray-100">
                      <p className="text-[11px] font-semibold text-gray-500 mb-2">검색 범위</p>
                      <div className="grid grid-cols-3 gap-2">
                        {Object.entries(AREA_CONFIGS).map(([key, area]) => (
                          <button
                            key={key}
                            onClick={() => setSelectedArea(key)}
                            className={`px-3 py-2 rounded-full text-[12px] font-medium transition-all ${
                              selectedArea === key
                                ? 'bg-[#C8852B] text-white shadow-sm'
                                : 'bg-white text-gray-500 border border-gray-200 hover:border-[#C8852B]/40'
                            }`}
                            data-testid={`area-chip-${key}`}
                          >
                            {area.name}
                          </button>
                        ))}
                      </div>
                      <p className="text-[11px] text-gray-400 mt-2">카카오맵 기반 실시간 검색</p>
                    </div>
                  </>
                ) : (
                  <>
                    <div className="bg-[#1428A0] rounded-2xl p-4 text-white">
                      <p className="text-[11px] text-white/60 mb-1">삼성전자 · 005930</p>
                      {stockSummary && !stockSummary.error ? (
                        <>
                          <div className="flex items-end gap-2">
                            <span className="text-2xl font-bold">{stockSummary.current_price}원</span>
                            <span className={`text-sm font-medium mb-0.5 ${stockSummary.change?.startsWith("+") ? "text-red-300" : stockSummary.change?.startsWith("-") ? "text-blue-300" : "text-white/60"}`}>
                              {stockSummary.change_rate}
                            </span>
                          </div>
                          <div className="flex gap-3 mt-2 text-[11px] text-white/60">
                            <span>시총 <span className="text-white/90">{stockSummary.market_cap}</span></span>
                            <span>{stockSummary.as_of_spoken ?? stockSummary.market_status} 기준</span>
                          </div>
                        </>
                      ) : (
                        <p className="text-white/60 text-sm">주가 정보 로딩 중...</p>
                      )}
                    </div>
                    <div>
                      <p className="text-[11px] font-semibold text-gray-500 mb-2 uppercase tracking-wide">빠른 질문</p>
                      <div className="grid grid-cols-2 gap-2">
                        {[
                          { label: "현재 주가", icon: <TrendingUp className="w-4 h-4" />, text: "삼성전자 현재 주가를 알려주세요" },
                          { label: "배당 정보", icon: <Briefcase className="w-4 h-4" />, text: "삼성전자 배당이 얼마인지 알려주세요" },
                          { label: "최근 공시", icon: <BarChart2 className="w-4 h-4" />, text: "최근 주요 공시 내용을 알려주세요" },
                          { label: "IR 연락처", icon: <Search className="w-4 h-4" />, text: "IR 담당자와 통화하고 싶습니다" },
                        ].map((item) => (
                          <button
                            key={item.label}
                            onClick={() => { onSendManualMessage(item.text); setMobileActiveTab("chat"); }}
                            disabled={isLoading || isTyping}
                            className="flex items-center gap-2 bg-white rounded-xl px-3 py-3 text-left shadow-sm border border-gray-100 hover:border-[#1428A0]/30 hover:bg-blue-50/50 transition-all disabled:opacity-40"
                            data-testid={`mobile-home-quick-${item.label}`}
                          >
                            <span className="text-[#1428A0]">{item.icon}</span>
                            <span className="text-[12px] font-medium text-gray-700">{item.label}</span>
                          </button>
                        ))}
                      </div>
                    </div>
                    <div className="bg-white rounded-2xl p-4 shadow-sm border border-gray-100">
                      <p className="text-[11px] font-semibold text-gray-500 mb-1">IR 담당 부서</p>
                      <p className="text-[13px] font-bold text-gray-800">02-2255-9000</p>
                      <p className="text-[11px] text-gray-400 mt-0.5">영업일 09:00 ~ 18:00</p>
                    </div>
                  </>
                )}
              </div>
            ) : (
              <div ref={mobileMessagesRef} className="flex-1 overflow-y-auto px-3 py-3 space-y-3" style={{ overscrollBehavior: "contain" }}>
                {isNamyeongdong && (
                  <div className="flex items-center justify-center gap-1.5 py-1.5">
                    <MapPin className="w-3 h-3 text-[#C8852B]" />
                    <span className="text-[11px] text-gray-500">{AREA_CONFIGS[selectedArea]?.name} 기준 검색 중</span>
                  </div>
                )}
                {messages.length === 0 && !isLoading && (
                  <div className="flex flex-col items-center justify-center h-full gap-3 text-center">
                    <div className={`w-12 h-12 rounded-full flex items-center justify-center ${isNamyeongdong ? "bg-[#C8852B]/10" : "bg-[#1428A0]/10"}`}>
                      <Bot className={`w-6 h-6 ${isNamyeongdong ? "text-[#C8852B]" : "text-[#1428A0]"}`} />
                    </div>
                    <div>
                      <p className="text-xs font-medium text-gray-700">{isNamyeongdong ? "AI단길 맛집 가이드" : "삼성전자 IR 아틀라스"}</p>
                      <p className="text-[11px] text-gray-400 mt-1">{isNamyeongdong ? "맛집이나 날씨를 물어보세요!" : "아래 입력창에 질문을 입력하세요."}</p>
                    </div>
                  </div>
                )}
                {messages.map((msg) => (
                  <div
                    key={msg.id}
                    className={`flex ${msg.role === "client" ? "justify-end" : "justify-start"}`}
                    data-testid={`mobile-message-${msg.id}`}
                  >
                    {msg.role === "atlas" && (
                      <div className={`w-7 h-7 rounded-full flex items-center justify-center shrink-0 mr-2 mt-1 ${isNamyeongdong ? "bg-[#C8852B]" : "bg-[#1428A0]"}`}>
                        <Bot className="w-3.5 h-3.5 text-white" />
                      </div>
                    )}
                    <div className="max-w-[78%]">
                      {msg.role === "atlas" && (
                        <div className="flex items-center gap-1.5 mb-1">
                          <span className={`text-[10px] font-bold ${isNamyeongdong ? "text-[#C8852B]" : "text-[#1428A0]"}`}>{isNamyeongdong ? "AI단길" : "IR 아틀라스"}</span>
                          {msg.functionCalling && (
                            <span className={`text-[9px] font-semibold px-1.5 py-0.5 rounded-full border ${isNamyeongdong ? "bg-[#C8852B]/10 text-[#A66B1F] border-[#C8852B]/20" : "bg-[#1428A0]/10 text-[#1428A0] border-[#1428A0]/20"}`}>{isNamyeongdong ? "카카오맵" : "실시간"}</span>
                          )}
                        </div>
                      )}
                      <div
                        className={`px-3.5 py-2.5 rounded-2xl text-[13px] leading-relaxed ${
                          msg.role === "client"
                            ? `${isNamyeongdong ? "bg-[#C8852B]" : "bg-[#1428A0]"} text-white rounded-tr-sm`
                            : "bg-white text-gray-800 rounded-tl-sm shadow-sm border border-gray-100"
                        }`}
                      >
                        <div className="whitespace-pre-wrap break-words [word-break:keep-all]">
                          {renderSimpleMarkdown(msg.role === "atlas" ? formatPlainToMarkdown(msg.content) : msg.content)}
                        </div>
                      </div>
                      {msg.role === "atlas" && msg.charts && msg.charts.length > 0 && (
                        <div className="flex flex-col gap-2">
                          {msg.charts.map((c, ci) => <ChartCard key={ci} chart={c} />)}
                        </div>
                      )}
                      {msg.role === "atlas" && msg.markers && msg.markers.length > 0 && (
                        <RestaurantMarkerList
                          markers={msg.markers}
                          sortUsed={msg.sort_used}
                          onSortClick={(sortType) => {
                            const message = sortType === 'distance'
                              ? '가까운순으로 다시 검색해줘'
                              : '추천순으로 다시 검색해줘';
                            sendWithArea(message);
                          }}
                        />
                      )}
                      {msg.role === "client" && (
                        <p className="text-[10px] text-gray-400 mt-0.5 text-right">나</p>
                      )}
                    </div>
                  </div>
                ))}
                {isLoading && (
                  <div className="flex justify-start">
                    <div className={`w-7 h-7 rounded-full flex items-center justify-center shrink-0 mr-2 ${isNamyeongdong ? "bg-[#C8852B]" : "bg-[#1428A0]"}`}>
                      <Bot className="w-3.5 h-3.5 text-white" />
                    </div>
                    <div className="bg-white rounded-2xl rounded-tl-sm shadow-sm border border-gray-100 px-4 py-3">
                      <div className="flex items-center gap-1">
                        <span className="w-1.5 h-1.5 rounded-full bg-gray-400 animate-bounce [animation-delay:0ms]" />
                        <span className="w-1.5 h-1.5 rounded-full bg-gray-400 animate-bounce [animation-delay:150ms]" />
                        <span className="w-1.5 h-1.5 rounded-full bg-gray-400 animate-bounce [animation-delay:300ms]" />
                      </div>
                    </div>
                  </div>
                )}
                <div ref={mobileBottomRef} />
              </div>
            )}

            {/* 음성 상태 배너 */}
            {(isRecording || isTranscribing || isAgentSpeaking) && (
              <div className={`px-4 py-2 shrink-0 flex items-center gap-2 ${
                isRecording ? "bg-red-50 border-t border-red-200" :
                isTranscribing ? "bg-blue-50 border-t border-blue-200" :
                "bg-amber-50 border-t border-amber-200"
              }`}>
                {isRecording && (
                  <>
                    <span className="w-2 h-2 rounded-full bg-red-500 animate-pulse shrink-0" />
                    <span className="text-[12px] text-red-600 font-medium flex-1">🎤 듣고 있습니다... 버튼을 눌러 전송</span>
                    <button
                      onClick={handleMicClick}
                      className="text-[11px] font-semibold text-red-500 border border-red-300 rounded-full px-2 py-0.5 hover:bg-red-100"
                      data-testid="button-mobile-stop-record"
                    >전송</button>
                  </>
                )}
                {isTranscribing && (
                  <>
                    <Loader2 className="w-3.5 h-3.5 text-blue-500 animate-spin shrink-0" />
                    <span className="text-[12px] text-blue-600 font-medium flex-1">⏳ 텍스트로 변환하는 중...</span>
                  </>
                )}
                {isAgentSpeaking && !isRecording && !isTranscribing && (
                  <>
                    <Volume2 className="w-3.5 h-3.5 text-amber-500 animate-pulse shrink-0" />
                    <span className="text-[12px] text-amber-600 font-medium flex-1">아틀라스가 말하는 중...</span>
                    <button
                      onClick={onStopAudio}
                      className="flex items-center gap-1 text-[11px] font-semibold text-amber-600 border border-amber-400 rounded-full px-2 py-0.5 hover:bg-amber-100 active:bg-amber-200"
                      data-testid="button-mobile-stop-audio"
                    >
                      <Square className="w-2.5 h-2.5 fill-amber-500" />중지
                    </button>
                  </>
                )}
              </div>
            )}

            {/* 입력바 */}
            <div className="bg-white border-t border-gray-100 px-3 py-2.5 shrink-0">
              <div className={`flex items-center gap-2 rounded-full px-3 py-2 transition-all ${
                isRecording ? "bg-red-50 ring-1 ring-red-300" :
                isTranscribing ? "bg-blue-50 ring-1 ring-blue-300" :
                isAgentSpeaking ? "bg-amber-50 ring-1 ring-amber-300" :
                "bg-[#F2F4F8]"
              }`}>
                <button
                  className={`transition-colors shrink-0 ${isNamyeongdong ? "text-gray-400 hover:text-[#C8852B]" : "text-gray-400 hover:text-[#1428A0]"}`}
                  data-testid="button-mobile-attach"
                >
                  <Plus className="w-4 h-4" />
                </button>
                <input
                  ref={mobileInputRef}
                  type="text"
                  value={isRecording ? "" : mobileInputText}
                  onChange={(e) => setMobileInputText(e.target.value)}
                  onKeyDown={handleMobileKeyDown}
                  placeholder={
                    isRecording ? "🎤 녹음 중..." :
                    isTranscribing ? "변환 중..." :
                    isAgentSpeaking ? "응답 중..." :
                    isNamyeongdong ? "맛집이나 날씨를 물어보세요..." :
                    "삼성전자 IR에 질문하세요..."
                  }
                  disabled={isLoading || isTyping || isRecording || isTranscribing}
                  readOnly={isRecording}
                  className={`flex-1 bg-transparent text-[13px] placeholder:text-gray-400 focus:outline-none disabled:opacity-60 ${
                    isRecording ? "text-red-500 font-medium" :
                    isAgentSpeaking ? "text-amber-600" :
                    "text-gray-700"
                  }`}
                  data-testid="input-mobile-message"
                />
                {/* 마이크 버튼 - 상태에 따라 변화 */}
                <button
                  onClick={handleMicClick}
                  disabled={(isLoading && !isRecording) || isTranscribing}
                  className={`relative w-8 h-8 rounded-full flex items-center justify-center shrink-0 transition-all ${
                    isRecording
                      ? "bg-red-500 text-white"
                      : isTranscribing
                      ? "bg-blue-400 text-white cursor-wait"
                      : isNamyeongdong ? "text-gray-400 hover:text-[#C8852B]" : "text-gray-400 hover:text-[#1428A0]"
                  }`}
                  data-testid="button-mobile-mic"
                >
                  {isRecording ? (
                    <>
                      <Send className="w-3.5 h-3.5" />
                      <span className="absolute inset-0 rounded-full border-2 border-red-400 animate-ping opacity-60" />
                    </>
                  ) : isTranscribing ? (
                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                  ) : (
                    <Mic className="w-4 h-4" />
                  )}
                </button>
                {/* 전송 / 중지 버튼 */}
                {isAgentSpeaking && !isRecording ? (
                  <button
                    onClick={onStopAudio}
                    className="w-8 h-8 rounded-full bg-amber-500 flex items-center justify-center shrink-0 hover:bg-amber-600 transition-colors"
                    data-testid="button-mobile-stop-speaking"
                  >
                    <Square className="w-3.5 h-3.5 text-white fill-white" />
                  </button>
                ) : (
                  <button
                    onClick={handleMobileSend}
                    disabled={!mobileInputText.trim() || isLoading || isTyping || isRecording}
                    className={`w-8 h-8 rounded-full flex items-center justify-center shrink-0 disabled:opacity-40 transition-opacity ${isNamyeongdong ? "bg-[#C8852B]" : "bg-[#1428A0]"}`}
                    data-testid="button-mobile-send"
                  >
                    {(isLoading || isTyping) ? (
                      <Loader2 className="w-3.5 h-3.5 text-white animate-spin" />
                    ) : (
                      <Send className="w-3.5 h-3.5 text-white" />
                    )}
                  </button>
                )}
              </div>
            </div>

            <div className="bg-white border-t border-gray-100 pb-4 pt-2 px-2 shrink-0">
              <div className="flex items-center justify-around">
                {isNamyeongdong ? (
                  <>
                    <button
                      onClick={() => setMobileActiveTab("home")}
                      className="flex flex-col items-center gap-0.5 px-3 py-1"
                      data-testid="mobile-nav-home"
                    >
                      <Home className={`w-5 h-5 ${mobileActiveTab === "home" ? "text-[#C8852B]" : "text-gray-400"}`} />
                      <span className={`text-[9px] ${mobileActiveTab === "home" ? "text-[#C8852B] font-semibold" : "text-gray-400"}`}>홈</span>
                    </button>
                    <button
                      onClick={() => setMobileActiveTab("chat")}
                      className="flex flex-col items-center gap-0.5 px-3 py-1"
                      data-testid="mobile-nav-chat"
                    >
                      <MessageCircle className={`w-5 h-5 ${mobileActiveTab === "chat" ? "text-[#C8852B]" : "text-gray-400"}`} />
                      <span className={`text-[9px] ${mobileActiveTab === "chat" ? "text-[#C8852B] font-semibold" : "text-gray-400"}`}>AI챗</span>
                    </button>
                    <button
                      onClick={() => { sendWithArea(`${AREA_CONFIGS[selectedArea].name} 맛집 추천해줘`); setMobileActiveTab("chat"); }}
                      disabled={isLoading || isTyping}
                      className="flex flex-col items-center gap-0.5 px-3 py-1 disabled:opacity-40"
                      data-testid="mobile-nav-food"
                    >
                      <UtensilsCrossed className={`w-5 h-5 ${mobileActiveTab === "stocks" ? "text-[#C8852B]" : "text-gray-400"}`} />
                      <span className={`text-[9px] ${mobileActiveTab === "stocks" ? "text-[#C8852B] font-semibold" : "text-gray-400"}`}>맛집</span>
                    </button>
                    <button
                      onClick={() => { sendWithArea(`${AREA_CONFIGS[selectedArea].name} 근처 카페 추천해줘`); setMobileActiveTab("chat"); }}
                      disabled={isLoading || isTyping}
                      className="flex flex-col items-center gap-0.5 px-3 py-1 disabled:opacity-40"
                      data-testid="mobile-nav-cafe"
                    >
                      <Coffee className={`w-5 h-5 ${mobileActiveTab === "disclosure" ? "text-[#C8852B]" : "text-gray-400"}`} />
                      <span className={`text-[9px] ${mobileActiveTab === "disclosure" ? "text-[#C8852B] font-semibold" : "text-gray-400"}`}>카페</span>
                    </button>
                  </>
                ) : (
                  <>
                    <button
                      onClick={() => setMobileActiveTab("home")}
                      className="flex flex-col items-center gap-0.5 px-3 py-1"
                      data-testid="mobile-nav-home"
                    >
                      <Home className={`w-5 h-5 ${mobileActiveTab === "home" ? "text-[#1428A0]" : "text-gray-400"}`} />
                      <span className={`text-[9px] ${mobileActiveTab === "home" ? "text-[#1428A0] font-semibold" : "text-gray-400"}`}>홈</span>
                    </button>
                    <button
                      onClick={() => setMobileActiveTab("chat")}
                      className="flex flex-col items-center gap-0.5 px-3 py-1"
                      data-testid="mobile-nav-chat"
                    >
                      <div className={`w-6 h-6 rounded-full flex items-center justify-center ${mobileActiveTab === "chat" ? "bg-[#1428A0]" : "bg-gray-200"}`}>
                        <Bot className={`w-3.5 h-3.5 ${mobileActiveTab === "chat" ? "text-white" : "text-gray-400"}`} />
                      </div>
                      <span className={`text-[9px] ${mobileActiveTab === "chat" ? "text-[#1428A0] font-semibold" : "text-gray-400"}`}>AI챗</span>
                    </button>
                    <button
                      onClick={() => { onSendManualMessage("삼성전자 현재 주가와 시가총액을 알려주세요"); setMobileActiveTab("chat"); }}
                      disabled={isLoading || isTyping}
                      className="flex flex-col items-center gap-0.5 px-3 py-1 disabled:opacity-40"
                      data-testid="mobile-nav-stocks"
                    >
                      <BarChart2 className={`w-5 h-5 ${mobileActiveTab === "stocks" ? "text-[#1428A0]" : "text-gray-400"}`} />
                      <span className={`text-[9px] ${mobileActiveTab === "stocks" ? "text-[#1428A0] font-semibold" : "text-gray-400"}`}>주가</span>
                    </button>
                    <button
                      onClick={() => { onSendManualMessage("최근 주요 공시 내용을 알려주세요"); setMobileActiveTab("chat"); }}
                      disabled={isLoading || isTyping}
                      className="flex flex-col items-center gap-0.5 px-3 py-1 disabled:opacity-40"
                      data-testid="mobile-nav-portfolio"
                    >
                      <Briefcase className={`w-5 h-5 ${mobileActiveTab === "disclosure" ? "text-[#1428A0]" : "text-gray-400"}`} />
                      <span className={`text-[9px] ${mobileActiveTab === "disclosure" ? "text-[#1428A0] font-semibold" : "text-gray-400"}`}>공시</span>
                    </button>
                  </>
                )}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
