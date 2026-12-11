const calendarPanel = document.getElementById('calendario');
const calendarMonth = document.getElementById('calendar-month');
const calendarDays = document.getElementById('calendar-days');
const agendaTitle = document.getElementById('agenda-title');
const agenda = document.getElementById('calendar-agenda');
const showMonth = document.getElementById('show-month');

const madridDate = new Intl.DateTimeFormat('es-ES', {
  timeZone: 'Europe/Madrid', year: 'numeric', month: '2-digit', day: '2-digit'
});
const monthLabel = new Intl.DateTimeFormat('es-ES', { month: 'long', year: 'numeric', timeZone: 'UTC' });
const dayLabel = new Intl.DateTimeFormat('es-ES', { dateStyle: 'full', timeZone: 'UTC' });

function madridDateKey() {
  const parts = Object.fromEntries(madridDate.formatToParts().map(({ type, value }) => [type, value]));
  return parts.year + '-' + parts.month + '-' + parts.day;
}

const today = madridDateKey();
const [todayYear, todayMonth] = today.split('-').map(Number);
let visibleMonth = new Date(Date.UTC(todayYear, todayMonth - 1, 1));
let selectedDay = null;
const sessions = [];

const upcomingSection = document.getElementById('upcoming-section');
const upcomingActivities = document.getElementById('upcoming-activities');
const archive = document.getElementById('activities');
for (const card of archive.querySelectorAll('.activity-card')) {
  const title = card.querySelector('h3').textContent;
  const dates = Array.from(card.querySelectorAll('time[datetime]'), (time) => {
    sessions.push({
      date: time.dateTime,
      details: time.closest('li').textContent.trim(),
      title,
      target: card.id
    });
    return time.dateTime;
  });

  const nextDate = dates.filter((date) => date >= today).sort()[0];
  if (nextDate) {
    card.dataset.nextDate = nextDate;
    upcomingActivities.append(card);
  }
}

for (const card of Array.from(upcomingActivities.children).sort(
  (first, second) => first.dataset.nextDate.localeCompare(second.dataset.nextDate)
)) {
  upcomingActivities.append(card);
}
document.getElementById('no-upcoming').hidden = upcomingActivities.childElementCount > 0;
document.getElementById('activity-archive').hidden = archive.childElementCount === 0;
upcomingSection.hidden = false;
sessions.sort((first, second) => first.date.localeCompare(second.date));

function renderAgenda(monthSessions) {
  const shownSessions = selectedDay ? monthSessions.filter(({ date }) => date === selectedDay) : monthSessions;
  agendaTitle.textContent = selectedDay ? dayLabel.format(new Date(selectedDay)) : 'Actividades del mes';
  agenda.replaceChildren();
  showMonth.hidden = !selectedDay;

  if (!shownSessions.length) {
    const emptyMessage = document.createElement('p');
    emptyMessage.textContent = 'No hay actividades registradas este mes.';
    agenda.append(emptyMessage);
    return;
  }

  const items = document.createElement('ul');
  items.className = 'resource-list';
  for (const { title, target, details } of shownSessions) {
    const item = document.createElement('li');
    const link = document.createElement('a');
    link.href = '#' + target;
    link.textContent = title;
    const text = document.createElement('span');
    text.textContent = details;
    item.append(link, text);
    items.append(item);
  }
  agenda.append(items);
}

function updateSelectedDay(monthSessions) {
  for (const button of calendarDays.querySelectorAll('button')) {
    button.setAttribute('aria-pressed', String(button.dataset.date === selectedDay));
  }
  renderAgenda(monthSessions);
}

function renderMonth() {
  const year = visibleMonth.getUTCFullYear();
  const month = visibleMonth.getUTCMonth();
  const monthKey = visibleMonth.toISOString().slice(0, 7);
  const monthSessions = sessions.filter(({ date }) => date.startsWith(monthKey));
  const daysWithEvents = new Set(monthSessions.map(({ date }) => date));
  const leadingDays = (visibleMonth.getUTCDay() + 6) % 7;
  const lastDay = new Date(Date.UTC(year, month + 1, 0)).getUTCDate();

  calendarMonth.textContent = monthLabel.format(visibleMonth);
  calendarDays.replaceChildren();
  for (let offset = 0; offset < leadingDays; offset += 1) {
    const space = document.createElement('span');
    space.setAttribute('aria-hidden', 'true');
    calendarDays.append(space);
  }

  for (let day = 1; day <= lastDay; day += 1) {
    const date = monthKey + '-' + String(day).padStart(2, '0');
    const hasEvents = daysWithEvents.has(date);
    const cell = document.createElement(hasEvents ? 'button' : 'span');
    cell.className = 'calendar-day';
    cell.textContent = day;
    if (date === today) cell.setAttribute('aria-current', 'date');

    if (hasEvents) {
      cell.type = 'button';
      cell.dataset.date = date;
      cell.setAttribute('aria-label', dayLabel.format(new Date(date)) + ', con actividades');
      cell.addEventListener('click', () => {
        selectedDay = selectedDay === date ? null : date;
        updateSelectedDay(monthSessions);
      });
    }
    calendarDays.append(cell);
  }
  updateSelectedDay(monthSessions);
}

function changeMonth(offset) {
  visibleMonth.setUTCMonth(visibleMonth.getUTCMonth() + offset);
  selectedDay = null;
  renderMonth();
}

document.getElementById('previous-month').addEventListener('click', () => changeMonth(-1));
document.getElementById('next-month').addEventListener('click', () => changeMonth(1));
document.getElementById('calendar-today').addEventListener('click', () => {
  visibleMonth = new Date(Date.UTC(todayYear, todayMonth - 1, 1));
  selectedDay = null;
  renderMonth();
});
showMonth.addEventListener('click', () => {
  const selectedButton = calendarDays.querySelector('[aria-pressed="true"]');
  selectedDay = null;
  updateSelectedDay(sessions.filter(({ date }) => date.startsWith(visibleMonth.toISOString().slice(0, 7))));
  selectedButton?.focus();
});

renderMonth();
calendarPanel.hidden = false;
