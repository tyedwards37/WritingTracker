import { useState } from 'react';
import CalendarView from '../components/CalendarView';
import { addMonths } from '../utils/dateHelpers';

export default function CalendarPage({ projects, logs }) {
  const now = new Date();
  const [year, setYear] = useState(now.getFullYear());
  const [month, setMonth] = useState(now.getMonth());
  const [selectedDate, setSelectedDate] = useState(null);
  const [projectFilter, setProjectFilter] = useState('');

  function goPrev() {
    const next = addMonths(year, month, -1);
    setYear(next.year);
    setMonth(next.month);
  }

  function goNext() {
    const next = addMonths(year, month, 1);
    setYear(next.year);
    setMonth(next.month);
  }

  function goToday() {
    const n = new Date();
    setYear(n.getFullYear());
    setMonth(n.getMonth());
    setSelectedDate(null);
  }

  return (
    <div>
      <header className="page-header">
        <h1>Writing calendar</h1>
        <p>See which days you wrote — darker days mean more progress.</p>
      </header>

      <div className="form-group" style={{ maxWidth: 280 }}>
        <label>Filter by project</label>
        <select
          value={projectFilter}
          onChange={(e) => setProjectFilter(e.target.value)}
        >
          <option value="">All projects</option>
          {projects.map((p) => (
            <option key={p.id} value={p.id}>
              {p.title}
            </option>
          ))}
        </select>
      </div>

      <CalendarView
        year={year}
        month={month}
        logs={logs}
        projects={projects}
        projectFilter={projectFilter || null}
        selectedDate={selectedDate}
        onDaySelect={setSelectedDate}
        onPrevMonth={goPrev}
        onNextMonth={goNext}
        onToday={goToday}
      />
    </div>
  );
}
