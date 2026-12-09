
import { useEffect, useState } from 'react';
import { Activity, Droplets, RefreshCw } from 'lucide-react';

import { api } from '../api';
import { useAuth } from '../context/AuthContext';

import Sidebar from '../components/Sidebar';
import DashboardHeader from '../components/DashboardHeader';
import StatCard from '../components/StatCard';
import GlucoseChart from '../components/GlucoseChart';
import ReadingForm from '../components/ReadingForm';
import ReadingList from '../components/ReadingList';
import ReportCard from '../components/ReportCard';

import { todayLocal } from '../utils/dates';

export default function Dashboard() {
  const { user, logout } = useAuth();

  const [date, setDate] = useState(todayLocal());
  const [reports, setReports] = useState(null);
  const [editing, setEditing] = useState(null);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);
  const [reloadKey, setReloadKey] = useState(0);
  const [activeSection, setActiveSection] = useState('overview');
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const reload = () => {
    setReloadKey((key) => key + 1);
  };

  useEffect(() => {
    let cancelled = false;

    async function loadReports() {
      setLoading(true);
      setError('');

      try {
        const [daily, monthToDate, monthly] = await Promise.all([
          api.report('daily', date),
          api.report('month-to-date', date),
          api.report('monthly', date),
        ]);

        if (!cancelled) {
          setReports({
            daily,
            monthToDate,
            monthly,
          });
        }
      } catch (err) {
        if (!cancelled) {
          setError(err.message);
        }
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    }

    loadReports();

    return () => {
      cancelled = true;
    };
  }, [date, reloadKey]);

  const dailyReadings = reports?.daily?.readings || [];
  const summary = reports?.daily?.summary;

  function handleSaved(saved) {
    setEditing(null);

    if (saved.date !== date) {
      setDate(saved.date);
    } else {
      reload();
    }
  }

  async function handleDelete(reading) {
    const confirmed = window.confirm(
      `Delete the ${reading.slotLabel} reading of ${reading.value} mg/dL?`
    );

    if (!confirmed) return;

    try {
      setError('');
      await api.deleteReading(reading.id);

      if (editing?.id === reading.id) {
        setEditing(null);
      }

      reload();
    } catch (err) {
      setError(err.message);
    }
  }

  function navigateTo(section) {
    setActiveSection(section);
    setSidebarOpen(false);

    const element = document.getElementById(section);

    if (element) {
      element.scrollIntoView({
        behavior: 'smooth',
        block: 'start',
      });
    }
  }

  return (
    <div className="app-shell">
      {sidebarOpen && (
        <button
          type="button"
          className="sidebar-backdrop"
          onClick={() => setSidebarOpen(false)}
          aria-label="Close navigation"
        />
      )}

      <div className={sidebarOpen ? 'sidebar-wrap sidebar-open' : 'sidebar-wrap'}>
        <Sidebar
          activeSection={activeSection}
          onNavigate={navigateTo}
          onLogout={logout}
          user={user}
        />
      </div>

      <main className="main-content">
        <DashboardHeader
          user={user}
          date={date}
          onDateChange={(nextDate) => {
            setDate(nextDate);
            setEditing(null);
          }}
          onMenuClick={() => setSidebarOpen(true)}
        />

        {error && (
          <div className="error-banner" role="alert">
            <span>{error}</span>
            <button type="button" onClick={reload}>
              <RefreshCw size={15} /> Retry
            </button>
          </div>
        )}

        <section className="welcome-banner" id="overview">
          <div className="welcome-content">
            <span className="welcome-tag">
              <Activity size={14} /> YOUR DAILY HEALTH SNAPSHOT
            </span>

            <h2>Understand your numbers. Take charge of your health.</h2>

            <p>
              Keep track of your readings and explore your glucose
              patterns over time.
            </p>
          </div>

          <div className="welcome-art" aria-hidden="true">
            <div className="welcome-orbit orbit-one" />
            <div className="welcome-orbit orbit-two" />
            <div className="welcome-heart">
              <Activity size={48} />
            </div>
            <div className="welcome-bubble bubble-one">
              <Droplets size={18} />
            </div>
            <div className="welcome-bubble bubble-two">
              <Activity size={17} />
            </div>
          </div>
        </section>

        <section className="stats-section">
          <div className="section-title-row">
            <div>
              <span className="section-kicker">AT A GLANCE</span>
              <h2>Today's overview</h2>
            </div>

            <span className="section-date">{date}</span>
          </div>

          {loading ? (
            <div className="loading-card">
              <div className="loader-spinner" />
              Loading your statistics...
            </div>
          ) : (
            <div className="stats-grid">
              <StatCard
                title="Average glucose"
                value={summary?.average}
                unit="mg/dL"
                description="Average of today's readings"
                type="average"
                accent="purple"
              />

              <StatCard
                title="Highest reading"
                value={summary?.highest}
                unit="mg/dL"
                description="Highest value recorded today"
                type="highest"
                accent="orange"
              />

              <StatCard
                title="Lowest reading"
                value={summary?.lowest}
                unit="mg/dL"
                description="Lowest value recorded today"
                type="lowest"
                accent="blue"
              />

              <StatCard
                title="Total readings"
                value={summary?.count ?? 0}
                description="Out of 4 daily slots"
                type="count"
                accent="pink"
              />
            </div>
          )}
        </section>

        <div className="dashboard-grid">
          <div className="dashboard-main-column">
            <GlucoseChart readings={dailyReadings} />

            <section className="content-card history-card" id="history">
              <div className="card-heading">
                <div>
                  <span className="section-kicker">YOUR RECORDS</span>
                  <h2>Reading history</h2>
                  <p>Your saved readings for the selected date.</p>
                </div>

                <span className="reading-count">
                  {dailyReadings.length} / 4
                </span>
              </div>

              {loading ? (
                <div className="inline-loading">
                  <div className="loader-spinner" />
                  Loading readings...
                </div>
              ) : (
                <ReadingList
                  readings={dailyReadings}
                  onEdit={setEditing}
                  onDelete={handleDelete}
                />
              )}
            </section>
          </div>

          <div className="dashboard-side-column">
            <ReadingForm
              selectedDate={date}
              takenSlots={dailyReadings.map((reading) => reading.slot)}
              editing={editing}
              onSaved={handleSaved}
              onCancelEdit={() => setEditing(null)}
            />

            <section className="insight-card">
              <div className="insight-icon">
                <Activity size={20} />
              </div>

              <h3>Consistency matters</h3>

              <p>
                Recording your readings regularly can help you and
                your healthcare professional understand patterns.
              </p>

              <span>One reading at a time.</span>
            </section>
          </div>
        </div>

        <section className="reports-section" id="reports">
          <div className="section-title-row">
            <div>
              <span className="section-kicker">YOUR PROGRESS</span>
              <h2>Reports & insights</h2>
              <p>Compare your readings across different periods.</p>
            </div>
          </div>

          {loading ? (
            <div className="loading-card">
              <div className="loader-spinner" />
              Preparing your reports...
            </div>
          ) : reports ? (
            <div className="reports-grid">
              <ReportCard
                title="Daily report"
                report={reports.daily}
              />

              <ReportCard
                title="Month to date"
                report={reports.monthToDate}
              />

              <ReportCard
                title="Previous month"
                report={reports.monthly}
              />
            </div>
          ) : (
            <div className="report-empty-state">
              Reports are not available right now.
            </div>
          )}
        </section>

        <footer className="dashboard-footer">
          <div className="footer-brand">
            <Activity size={17} />
            <strong>Sweety</strong>
          </div>

          <p>
            Your personal glucose tracking companion.
          </p>

          <span>For tracking purposes, not medical diagnosis.</span>
        </footer>
      </main>
    </div>
  );
}
