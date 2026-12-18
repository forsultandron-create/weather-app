const $ = id => document.getElementById(id);
// WMO weather codes returned by Open-Meteo
const CODES = {0:['Clear Sky','☀️'],1:['Mainly Clear','🌤️'],2:['Few Clouds','⛅'],3:['Overcast Clouds','☁️'],
  45:['Fog','🌫️'],48:['Rime Fog','🌫️'],51:['Light Drizzle','🌦️'],53:['Drizzle','🌦️'],55:['Heavy Drizzle','🌧️'],
  56:['Freezing Drizzle','🌧️'],57:['Freezing Drizzle','🌧️'],61:['Light Rain','🌦️'],63:['Rain','🌧️'],65:['Heavy Rain','🌧️'],
  66:['Freezing Rain','🌧️'],67:['Freezing Rain','🌧️'],71:['Light Snow','🌨️'],73:['Snow','🌨️'],75:['Heavy Snow','❄️'],
  77:['Snow Grains','❄️'],80:['Light Showers','🌦️'],81:['Showers','🌧️'],82:['Violent Showers','⛈️'],
  85:['Snow Showers','🌨️'],86:['Heavy Snow Showers','❄️'],95:['Thunderstorm','⛈️'],96:['Thunderstorm, Hail','⛈️'],99:['Thunderstorm, Hail','⛈️']};

async function getJSON(url) {
  const res = await fetch(url);
  if (!res.ok) throw new Error('Weather service error. Try again.');
  return res.json();
}

async function showWeather(name) {
  $('msg').textContent = '';
  $('find').disabled = true;
  try {
    const geo = await getJSON(`https://geocoding-api.open-meteo.com/v1/search?count=1&language=en&name=${encodeURIComponent(name)}`);
    if (!geo.results) throw new Error('City not found. Check the spelling.');
    const { latitude, longitude, name: city } = geo.results[0];
    const { current } = await getJSON(`https://api.open-meteo.com/v1/forecast?latitude=${latitude}&longitude=${longitude}&current=temperature_2m,weather_code&timezone=auto`);
    const [text, icon] = CODES[current.weather_code] || ['Unknown', '🌡️'];
    const [y, m, d] = current.time.slice(0, 10).split('-').map(Number); // city local date
    const date = new Date(y, m - 1, d);
    $('date').textContent = `${date.toLocaleDateString('en-US', { weekday: 'long' })}, ${String(d).padStart(2, '0')} ${date.toLocaleDateString('en-US', { month: 'long' })}`;
    $('temp').textContent = Math.round(current.temperature_2m);
    $('place').textContent = city;
    $('sky').textContent = text;
    $('icon').textContent = icon;
    $('card').hidden = false;
  } catch (err) {
    $('card').hidden = true;
    $('msg').textContent = err instanceof TypeError ? 'No connection. Check your internet.' : err.message;
  } finally {
    $('find').disabled = false;
  }
}

$('form').addEventListener('submit', e => {
  e.preventDefault();
  const name = $('city').value.trim();
  if (name) showWeather(name);
});
document.querySelectorAll('[name=theme]').forEach(r =>
  r.addEventListener('change', () => { $('card').className = `card ${r.value}`; }));
$('clear').addEventListener('click', () => { $('form').reset(); $('card').hidden = true; $('card').className = 'card classic'; $('msg').textContent = ''; });

// Saved cities: hold FIND to open
let cities = ['Bishkek', 'New York', 'Toronto'];
try { cities = JSON.parse(localStorage.getItem('cities')) || cities; } catch {}

function save() {
  try { localStorage.setItem('cities', JSON.stringify(cities)); } catch {}
  $('list').replaceChildren(...cities.map(name => {
    const li = document.createElement('li');
    const pick = document.createElement('button');
    const del = document.createElement('button');
    pick.type = del.type = 'button';
    pick.textContent = name;
    del.textContent = '×';
    del.setAttribute('aria-label', `Delete ${name}`);
    pick.onclick = () => { $('city').value = name; $('saved').hidden = true; showWeather(name); };
    del.onclick = () => { cities = cities.filter(c => c !== name); save(); };
    li.append(pick, del);
    return li;
  }));
}

let timer, held = false;
const openList = () => { held = true; $('saved').hidden = false; };
const stopHold = () => { clearTimeout(timer); $('find').classList.remove('holding'); };

$('find').addEventListener('pointerdown', e => {
  if (e.button !== 0) return;
  held = false;
  $('find').classList.add('holding');
  timer = setTimeout(() => { openList(); stopHold(); }, 600);
});
['pointerup', 'pointerleave', 'pointercancel'].forEach(t => $('find').addEventListener(t, stopHold));
$('find').addEventListener('contextmenu', e => { e.preventDefault(); stopHold(); openList(); });
$('find').addEventListener('click', e => { if (held) { e.preventDefault(); held = false; } });
$('find').addEventListener('keydown', () => { held = false; });

$('add').addEventListener('click', () => {
  const name = $('city').value.trim();
  if (!name) { $('msg').textContent = 'Type a city name first.'; return; }
  if (!cities.some(c => c.toLowerCase() === name.toLowerCase())) cities.push(name);
  $('msg').textContent = '';
  save();
});
save();
