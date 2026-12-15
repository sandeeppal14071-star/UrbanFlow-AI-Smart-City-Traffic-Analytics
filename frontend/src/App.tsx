import {useEffect,useState} from 'react';
import {ResponsiveContainer,LineChart,Line,CartesianGrid,XAxis,YAxis,Tooltip,BarChart,Bar,AreaChart,Area,PieChart,Pie,Cell} from 'recharts';
import {Activity,Car,AlertTriangle,MapPin,Gauge,CloudRain,Brain,Download,RefreshCw,Menu,LayoutDashboard,TrendingUp,Shield,Clock,Database} from 'lucide-react';
import { MapContainer, TileLayer, Marker, Popup } from 'react-leaflet';
import 'leaflet/dist/leaflet.css';
const API = 'http://127.0.0.1:8002/api';
type Obj=Record<string,any>;
function App(){
 const [page,setPage]=useState('Overview'); const [summary,setSummary]=useState<Obj>({}); const [hourly,setHourly]=useState<Obj[]>([]); const [roads,setRoads]=useState<Obj[]>([]); const [hotspots,setHotspots]=useState<Obj[]>([]); const [daily,setDaily]=useState<Obj[]>([]); const [weather,setWeather]=useState<Obj>({weather:[]}); const [pred,setPred]=useState<Obj>({comparison:[]}); const [insights,setInsights]=useState<string[]>([]); const [anomalies,setAnomalies]=useState<Obj[]>([]); const [filters,setFilters]=useState<Obj>({roads:['All roads'],weather:['All weather']}); const [road,setRoad]=useState('All roads'); const [condition,setCondition]=useState('All weather'); const [loading,setLoading]=useState(true);
const [liveTraffic,setLiveTraffic]=useState<Obj>({});
const [liveLocations,setLiveLocations]=useState<Obj[]>([]);
 const qs=`?road=${encodeURIComponent(road)}&weather=${encodeURIComponent(condition)}`;
 async function load(){setLoading(true);try{const [s,h,r,ho,d,w,p,i,a,f]=await Promise.all(['/dashboard/summary','/traffic/hourly','/traffic/roads','/congestion/hotspots','/traffic/daily','/weather/impact','/predictions/traffic','/analytics/insights','/anomalies','/filters'].map(x=>fetch(API+x+(x==='/analytics/insights'||x==='/anomalies'||x==='/filters'||x==='/predictions/traffic'?'':qs)).then(v=>v.json())));setSummary(s);setHourly(h);setRoads(r);setHotspots(ho);setDaily(d);setWeather(w);setPred(p);setInsights(i.items||[]);setAnomalies(a);setFilters(f);}catch(e){console.error(e);alert('Cannot reach API. Start the backend first.')}finally{setLoading(false)}}
useEffect(()=>{
  const fetchLiveTraffic = async () => {
    try {
      const response = await fetch(`${API}/traffic/live`);
      if (!response.ok) throw new Error('Live traffic API error');
      const data = await response.json();
      setLiveTraffic(data);
      const locationsResponse = await fetch(`${API}/traffic/live/locations`);
if (!locationsResponse.ok) throw new Error('Live locations API error');

const locationsData = await locationsResponse.json();
setLiveLocations(locationsData.locations || []);
    } catch (error) {
      console.error('Live traffic error:', error);
    }
  };

  fetchLiveTraffic();
  const timer = setInterval(fetchLiveTraffic, 60000);

  return () => clearInterval(timer);
}, []);
 const nav=[['Overview',LayoutDashboard],['Traffic Analytics',TrendingUp],['Congestion Intelligence',MapPin],['Accident & Safety',Shield],['Mobility Patterns',Clock],['Traffic Prediction',Brain],['Weather Impact',CloudRain],['Anomaly Detection',AlertTriangle]];
 const kpis=[['Observations',summary.observations,Database],['Avg. vehicle volume',summary.avg_volume,Car],['Average speed',`${summary.avg_speed||0} km/h`,Gauge],['Congestion index',`${summary.congestion_index||0}%`,Activity],['Accident records',summary.accidents,AlertTriangle],['Detected hotspots',summary.hotspots,MapPin],['Peak traffic hour',`${String(summary.peak_hour??0).padStart(2,'0')}:00`,Clock]];
 const card=(title:string,sub:string,children:any)=><section className="panel"><div className="panelhead"><div><h3>{title}</h3><p>{sub}</p></div></div>{children}</section>;
 const chart=(data:any[],x:string,key:string,color='#6C8CFF')=><ResponsiveContainer width="100%" height={260}><LineChart data={data}><CartesianGrid stroke="#27334a" strokeDasharray="3 3"/><XAxis dataKey={x} stroke="#8492aa"/><YAxis stroke="#8492aa"/><Tooltip contentStyle={{background:'#111b2c',border:'1px solid #34415a',borderRadius:10}}/><Line type="monotone" dataKey={key} stroke={color} strokeWidth={3} dot={false}/></LineChart></ResponsiveContainer>;
 return <div className="shell"><aside className="sidebar"><div className="brand"><div className="brandicon"><Activity/></div><div><b>UrbanFlow<span> AI</span></b><small>MOBILITY INTELLIGENCE</small></div></div><div className="navlabel">WORKSPACE</div>{nav.map(([name,Icon]:any)=><button className={`navitem ${page===name?'active':''}`} onClick={()=>setPage(name)} key={name}><Icon size={17}/>{name}</button>)}<div className="sidebottom"><div className="statusdot"/> Demo environment <small>v1.0.0</small></div></aside>
 <main className="main"><header><div><div className="eyebrow">SMART CITY COMMAND CENTER</div><h1>{page}</h1><p className="muted">Urban mobility, traffic performance and predictive intelligence</p></div><div className="headeractions"><span className="sourcepill">● LIVE TRAFFIC + DEMO ANALYTICS</span><button className="iconbtn" onClick={load}><RefreshCw size={17}/></button><a className="export" href="http://localhost:8000/api/reports/summary.csv"><Download size={16}/> Export CSV</a></div></header>
 <div className="filters"><label>ROAD<select value={road} onChange={e=>setRoad(e.target.value)}>{(filters.roads||['All roads']).map((x:string)=><option>{x}</option>)}</select></label><label>WEATHER<select value={condition} onChange={e=>setCondition(e.target.value)}>{(filters.weather||['All weather']).map((x:string)=><option>{x}</option>)}</select></label><div className="updated"> <span className="statusdot"/> {loading?'Refreshing analytics':'Analytics up to date'}</div></div>
 {page==='Overview'&&<><div className="kpis">{kpis.map(([name,value,Icon]:any)=><div className="kpi"><div className="kpitop"><span>{name}</span><Icon size={18}/></div><strong>{value??'—'}</strong><small>Filtered sample observations</small></div>)}</div><div className="grid2">{card('Hourly traffic profile','Average vehicle volume by hour',<ResponsiveContainer width="100%" height={260}><AreaChart data={hourly}><defs><linearGradient id="fill" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor="#6c8cff" stopOpacity={.35}/><stop offset="100%" stopColor="#6c8cff" stopOpacity={0}/></linearGradient></defs><CartesianGrid stroke="#27334a" strokeDasharray="3 3"/><XAxis dataKey="hour" stroke="#8492aa"/><YAxis stroke="#8492aa"/><Tooltip contentStyle={{background:'#111b2c',border:'1px solid #34415a'}}/><Area type="monotone" dataKey="volume" stroke="#6c8cff" fill="url(#fill)" strokeWidth={3}/></AreaChart></ResponsiveContainer>)}
 {card('Road congestion ranking','Mean congestion by road',<ResponsiveContainer width="100%" height={260}><BarChart data={roads.slice(0,7)} layout="vertical"><CartesianGrid stroke="#27334a" strokeDasharray="3 3"/><XAxis type="number" stroke="#8492aa"/><YAxis type="category" dataKey="road" width={115} stroke="#8492aa"/><Tooltip contentStyle={{background:'#111b2c',border:'1px solid #34415a'}}/><Bar dataKey="congestion" fill="#ff9c68" radius={[0,6,6,0]}/></BarChart></ResponsiveContainer>)}</div><div className="grid2">{card('Weekly mobility pattern','Average traffic volume by weekday',<ResponsiveContainer width="100%" height={230}><BarChart data={daily}><CartesianGrid stroke="#27334a" strokeDasharray="3 3"/><XAxis dataKey="day" stroke="#8492aa"/><YAxis stroke="#8492aa"/><Tooltip/><Bar dataKey="volume" fill="#43c6ac" radius={[6,6,0,0]}/></BarChart></ResponsiveContainer>)}{card('Weather and traffic','Average congestion by weather condition',<ResponsiveContainer width="100%" height={230}><BarChart data={weather.weather||[]}><CartesianGrid stroke="#27334a" strokeDasharray="3 3"/><XAxis dataKey="weather" stroke="#8492aa"/><YAxis stroke="#8492aa"/><Tooltip/><Bar dataKey="congestion" fill="#a78bfa" radius={[6,6,0,0]}/></BarChart></ResponsiveContainer>)}</div><div className="grid2">{card('Automated analytical findings','Generated from the demonstration dataset',<ul className="insights">{insights.map(x=><li>{x}</li>)}</ul>)}{card('Data provenance','Transparency and responsible interpretation',<div className="provenance"><Database size={25}/><b>Reproducible sample dataset</b><p>5,000 synthetic traffic observations generated for application testing. The locations are illustrative Delhi-area coordinates and are not official traffic measurements.</p><span>Source label: synthetic_demo</span></div>)}</div></>}
 {page==='Traffic Analytics'&&<div className="grid2">{card('Hourly volume','Average vehicle volume',chart(hourly,'hour','volume'))}{card('Hourly average speed','Speed in km/h',chart(hourly,'hour','speed','#43c6ac'))}{card('Daily traffic','Volume by weekday',<ResponsiveContainer width="100%" height={260}><BarChart data={daily}><XAxis dataKey="day"/><YAxis/><Tooltip/><Bar dataKey="volume" fill="#6c8cff"/></BarChart></ResponsiveContainer>)}{card('Road-level performance','Average volume, speed and congestion',<Table rows={roads} cols={['road','avg_volume','avg_speed','congestion']}/>)}</div>}
 {page==='Congestion Intelligence'&&card('Detected congestion zones','Road-level aggregate centroids; severity uses documented demo thresholds',<Table rows={hotspots} cols={['road','severity','congestion','volume','latitude','longitude']}/> )}
 {page==='Accident & Safety'&&card('Road safety analytics','Accident flags in synthetic observations; not verified crash records',<Table rows={roads} cols={['road','accidents','avg_speed','congestion']}/> )}
 {page==='Mobility Patterns'&&<div className="grid2">{card('Weekly mobility','Average traffic volume',chart(daily,'day','volume'))}{card('Hourly mobility','Volume profile',chart(hourly,'hour','volume'))}</div>}
 {page==='Traffic Prediction'&&<>{card('Model evaluation','Random Forest with chronological 80/20 holdout',<div className="modelmetrics"><div><small>MAE</small><b>{pred.mae}</b></div><div><small>RMSE</small><b>{pred.rmse}</b></div><div><small>R²</small><b>{pred.r2}</b></div><div><small>MODEL</small><b>{pred.model}</b></div></div>)}{card('Observed vs fitted holdout sample','Last 24 observations in the holdout set; not a live future forecast',<ResponsiveContainer width="100%" height={300}><LineChart data={pred.comparison||[]}><CartesianGrid stroke="#27334a" strokeDasharray="3 3"/><XAxis dataKey="timestamp" hide/><YAxis/><Tooltip/><Line dataKey="actual" stroke="#43c6ac" dot={false}/><Line dataKey="predicted" stroke="#a78bfa" dot={false}/></LineChart></ResponsiveContainer>)}</>}
 {page==='Weather Impact'&&card('Weather comparison','Descriptive association; not causal evidence',<Table rows={weather.weather||[]} cols={['weather','volume','speed','congestion','accidents']}/> )}
 {page==='Anomaly Detection'&&card('Unusual traffic observations','Isolation Forest results (up to 100 sample rows)',<Table rows={anomalies} cols={['timestamp','road','vehicle_volume','avg_speed_kmh','congestion_pct']}/> )}
 <section className="panel">
  <h3>Live Traffic – Greater Noida</h3>
  <p>Current Speed: <strong>{liveTraffic.current_speed_kmh ?? 'Waiting'} km/h</strong></p>
  <p>Free Flow Speed: <strong>{liveTraffic.free_flow_speed_kmh ?? '—'} km/h</strong></p>
  <p>Congestion: <strong>{liveTraffic.congestion_percent_estimate ?? '—'}%</strong></p>
  <p>Source: {liveTraffic.source ?? 'TomTom Traffic API'}</p>
  <p>Last Updated: {liveTraffic.fetched_at
  ? new Date(liveTraffic.fetched_at).toLocaleString('en-IN', {
      timeZone: 'Asia/Kolkata',
      day: '2-digit',
      month: 'short',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
      hour12: true
    })
  : 'Waiting for data'}</p>
</section>

<section className="panel">
  <h3>Live Traffic – Greater Noida Areas</h3>
  <p>Real-time road speed data from TomTom Traffic API</p>

  <div className="tablewrap">
    <table>
      <thead>
        <tr>
          <th>Location</th>
          <th>Current Speed</th>
          <th>Free Flow Speed</th>
          <th>Congestion</th>
          <th>Status</th>
        </tr>
      </thead>
      <tbody>
        {liveLocations.map((item: any, index: number) => (
          <tr key={index}>
            <td>{item.location}</td>
            <td>{item.current_speed_kmh ?? "-"} km/h</td>
            <td>{item.free_flow_speed_kmh ?? "-"} km/h</td>
            <td>
              {item.congestion_percent_estimate ?? "-"}%
            </td>
            <td>{item.status}</td>
          </tr>
        ))}
      </tbody>
    </table>
  </div>
<h3>Greater Noida Live Traffic Map</h3>

<MapContainer
  center={[28.4744, 77.5040]}
  zoom={12}
  style={{ height: '400px', width: '100%' }}
>
  <TileLayer
    attribution='&copy; OpenStreetMap contributors'
    url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
  />
  <Marker position={[28.4744, 77.5040]}>
    <Popup>Greater Noida Test Point</Popup>
  </Marker>
  <Marker position={[28.4652, 77.5080]}>
    <Popup>Pari Chowk Area</Popup>
  </Marker>
  <Marker position={[28.4560, 77.5000]}>
    <Popup>Knowledge Park II Area</Popup>
  </Marker>
  <Marker position={[28.5120, 77.5080]}>
    <Popup>Surajpur Area</Popup>
  </Marker>
</MapContainer>
</section>
 <footer>URBANFLOW AI <span>•</span> Built for academic demonstration <span>•</span> Synthetic data is clearly labeled</footer></main></div>
}
function Table({rows,cols}:any){return <div className="tablewrap"><table><thead><tr>{cols.map((c:string)=><th>{c.replaceAll('_',' ')}</th>)}</tr></thead><tbody>{rows.slice(0,30).map((r:any)=><tr>{cols.map((c:string)=><td>{typeof r[c]==='number'?Number(r[c]).toFixed(1):r[c]??'—'}</td>)}</tr>)}</tbody></table></div>}
export default App;
