const collectionAreas = [
  {
    id: "centro",
    name: "Centro",
    description: "Segundas, quartas e sextas às 19:30",
    latitude: -23.55052,
    longitude: -46.633308,
    schedule: [
      { weekday: 1, hour: 19, minute: 30 },
      { weekday: 3, hour: 19, minute: 30 },
      { weekday: 5, hour: 19, minute: 30 }
    ]
  },
  {
    id: "jardim-verde",
    name: "Jardim Verde",
    description: "Terças, quintas e sábados às 18:00",
    latitude: -23.557,
    longitude: -46.62,
    schedule: [
      { weekday: 2, hour: 18, minute: 0 },
      { weekday: 4, hour: 18, minute: 0 },
      { weekday: 6, hour: 18, minute: 0 }
    ]
  },
  {
    id: "vila-nova",
    name: "Vila Nova",
    description: "Segundas, quartas e sextas às 07:00",
    latitude: -23.545,
    longitude: -46.65,
    schedule: [
      { weekday: 1, hour: 7, minute: 0 },
      { weekday: 3, hour: 7, minute: 0 },
      { weekday: 5, hour: 7, minute: 0 }
    ]
  },
  {
    id: "bairro-alto",
    name: "Bairro Alto",
    description: "Terças, quintas e sábados às 20:15",
    latitude: -23.565,
    longitude: -46.642,
    schedule: [
      { weekday: 2, hour: 20, minute: 15 },
      { weekday: 4, hour: 20, minute: 15 },
      { weekday: 6, hour: 20, minute: 15 }
    ]
  }
];

const weekdayNames = [
  "domingo",
  "segunda-feira",
  "terça-feira",
  "quarta-feira",
  "quinta-feira",
  "sexta-feira",
  "sábado"
];

const areaSelect = document.querySelector("#area-select");
const nextTime = document.querySelector("#next-time");
const statusMessage = document.querySelector("#status-message");
const locationButton = document.querySelector("#location-button");
const notifyButton = document.querySelector("#notify-button");
const testAlertButton = document.querySelector("#test-alert-button");
const startButton = document.querySelector("#start-button");
const timeElements = {
  days: document.querySelector("#days"),
  hours: document.querySelector("#hours"),
  minutes: document.querySelector("#minutes"),
  seconds: document.querySelector("#seconds")
};

let selectedArea = collectionAreas[0];
let reminderTimer = null;

function setup() {
  collectionAreas.forEach((area) => {
    const option = document.createElement("option");
    option.value = area.id;
    option.textContent = `${area.name} - ${area.description}`;
    areaSelect.appendChild(option);
  });

  areaSelect.value = selectedArea.id;
  areaSelect.addEventListener("change", handleAreaChange);
  locationButton.addEventListener("click", requestLocation);
  notifyButton.addEventListener("click", scheduleReminder);
  testAlertButton.addEventListener("click", showTestNotification);
  startButton.addEventListener("click", () => {
    document.querySelector("#consulta").scrollIntoView({ behavior: "smooth" });
  });

  updateCountdown();
  setInterval(updateCountdown, 1000);
}

function handleAreaChange(event) {
  selectedArea =
    collectionAreas.find((area) => area.id === event.target.value) ?? collectionAreas[0];
  updateCountdown();
  setStatus(`Área selecionada: ${selectedArea.name}. ${selectedArea.description}.`);
}

function updateCountdown() {
  const nextCollection = getNextCollection(selectedArea.schedule);
  const remaining = getRemainingTime(nextCollection.date);

  nextTime.textContent = formatDateTime(nextCollection.date);
  timeElements.days.textContent = pad(remaining.days);
  timeElements.hours.textContent = pad(remaining.hours);
  timeElements.minutes.textContent = pad(remaining.minutes);
  timeElements.seconds.textContent = pad(remaining.seconds);
}

function getNextCollection(schedule, fromDate = new Date()) {
  const candidates = [];

  for (let daysAhead = 0; daysAhead <= 7; daysAhead += 1) {
    const candidateDay = new Date(fromDate);
    candidateDay.setDate(fromDate.getDate() + daysAhead);

    schedule.forEach((item) => {
      if (candidateDay.getDay() !== item.weekday) return;

      const candidate = new Date(candidateDay);
      candidate.setHours(item.hour, item.minute, 0, 0);

      if (candidate > fromDate) {
        candidates.push({ date: candidate, schedule: item });
      }
    });
  }

  candidates.sort((a, b) => a.date.getTime() - b.date.getTime());
  return candidates[0];
}

function getRemainingTime(targetDate, fromDate = new Date()) {
  const difference = Math.max(0, targetDate.getTime() - fromDate.getTime());
  const totalSeconds = Math.floor(difference / 1000);

  return {
    days: Math.floor(totalSeconds / 86400),
    hours: Math.floor((totalSeconds % 86400) / 3600),
    minutes: Math.floor((totalSeconds % 3600) / 60),
    seconds: totalSeconds % 60
  };
}

function formatDateTime(date) {
  const weekday = weekdayNames[date.getDay()];
  const day = pad(date.getDate());
  const month = pad(date.getMonth() + 1);
  const hour = pad(date.getHours());
  const minute = pad(date.getMinutes());

  return `${weekday}, ${day}/${month} às ${hour}:${minute}`;
}

function requestLocation() {
  if (!navigator.geolocation) {
    setStatus("Seu navegador não oferece suporte à localização.");
    return;
  }

  setStatus("Buscando sua localização...");

  navigator.geolocation.getCurrentPosition(
    (position) => {
      const nearestArea = findNearestArea(position.coords, collectionAreas);
      selectedArea = nearestArea;
      areaSelect.value = nearestArea.id;
      updateCountdown();
      setStatus(
        `Encontramos ${nearestArea.name}, a cerca de ${formatDistance(
          nearestArea.distanceMeters
        )}.`
      );
    },
    () => {
      setStatus("Não foi possível acessar sua localização. Escolha o bairro manualmente.");
    },
    { enableHighAccuracy: false, timeout: 10000, maximumAge: 60000 }
  );
}

async function scheduleReminder() {
  if (!("Notification" in window)) {
    setStatus("Seu navegador não tem suporte a notificações.");
    return;
  }

  const permission =
    Notification.permission === "granted" ? "granted" : await Notification.requestPermission();

  if (permission !== "granted") {
    setStatus("Permita notificações no navegador para receber o lembrete.");
    return;
  }

  if (reminderTimer) {
    window.clearTimeout(reminderTimer);
  }

  const nextCollection = getNextCollection(selectedArea.schedule);
  const reminderDate = new Date(nextCollection.date.getTime() - 30 * 60 * 1000);
  const delay = Math.max(5000, reminderDate.getTime() - Date.now());

  reminderTimer = window.setTimeout(() => {
    sendNotification("Hora de retirar o lixo", `A coleta em ${selectedArea.name} está próxima.`);
  }, delay);

  setStatus(`Lembrete ativado para ${formatDateTime(new Date(Date.now() + delay))}.`);
}

async function showTestNotification() {
  if (!("Notification" in window)) {
    setStatus("Seu navegador não tem suporte a notificações.");
    return;
  }

  const permission =
    Notification.permission === "granted" ? "granted" : await Notification.requestPermission();

  if (permission !== "granted") {
    setStatus("Permita notificações no navegador para testar o aviso.");
    return;
  }

  sendNotification("ColetaJá", `A coleta em ${selectedArea.name} passa ${nextTime.textContent}.`);
  setStatus("Aviso de teste enviado.");
}

function sendNotification(title, body) {
  new Notification(title, { body });
}

function findNearestArea(coords, areas) {
  const rankedAreas = areas.map((area) => ({
    ...area,
    distanceMeters: getDistanceInMeters(
      coords.latitude,
      coords.longitude,
      area.latitude,
      area.longitude
    )
  }));

  rankedAreas.sort((a, b) => a.distanceMeters - b.distanceMeters);
  return rankedAreas[0];
}

function getDistanceInMeters(lat1, lon1, lat2, lon2) {
  const earthRadius = 6371000;
  const dLat = toRadians(lat2 - lat1);
  const dLon = toRadians(lon2 - lon1);
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(toRadians(lat1)) *
      Math.cos(toRadians(lat2)) *
      Math.sin(dLon / 2) *
      Math.sin(dLon / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));

  return earthRadius * c;
}

function formatDistance(distanceMeters) {
  if (distanceMeters < 1000) {
    return `${Math.round(distanceMeters)} m`;
  }

  return `${(distanceMeters / 1000).toFixed(1)} km`;
}

function toRadians(value) {
  return (value * Math.PI) / 180;
}

function setStatus(message) {
  statusMessage.textContent = message;
}

function pad(value) {
  return String(value).padStart(2, "0");
}

setup();
