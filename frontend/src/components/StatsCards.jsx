import { Briefcase, UserCheck, UserX, Users } from 'lucide-react';

export default function StatsCards({ employees }) {
  const total = employees.length;
  const active = employees.filter((emp) => emp.status === 'Active').length;
  const inactive = employees.filter((emp) => emp.status === 'Inactive').length;
  const departments = new Set(
    employees.map((emp) => emp.department).filter(Boolean)
  ).size;

  const activeRate = total > 0 ? Math.round((active / total) * 100) : 0;

  const cards = [
    {
      label: 'Total Employees',
      value: total,
      hint: 'All records in directory',
      icon: Users,
      tone: 'indigo',
    },
    {
      label: 'Active',
      value: active,
      hint: `${activeRate}% of workforce`,
      icon: UserCheck,
      tone: 'emerald',
    },
    {
      label: 'Inactive',
      value: inactive,
      hint: 'On leave or offboarded',
      icon: UserX,
      tone: 'rose',
    },
    {
      label: 'Departments',
      value: departments,
      hint: 'Active teams represented',
      icon: Briefcase,
      tone: 'amber',
    },
  ];

  return (
    <section className="stats-grid" aria-label="Employee summary metrics">
      {cards.map((card) => {
        const Icon = card.icon;
        return (
          <article key={card.label} className="stat-card">
            <div className="stat-card-top">
              <span className="stat-label">{card.label}</span>
              <span className={`stat-icon stat-icon--${card.tone}`}>
                <Icon size={18} />
              </span>
            </div>
            <div className="stat-value">{card.value}</div>
            <div className="stat-hint">{card.hint}</div>
          </article>
        );
      })}
    </section>
  );
}
