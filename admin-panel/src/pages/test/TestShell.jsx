import StatCard from '../../components/common/StatCard';
import Card from '../../components/common/Card';
import Button from '../../components/common/Button';
import StatusBadge from '../../components/common/StatusBadge';
import ScoreGauge from '../../components/common/ScoreGauge';
import { Users, Car, FileText, TrendingUp } from 'lucide-react';

const TestShell = () => {
  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div>
        <h1 className="text-2xl font-bold font-display text-slate-900">Test Shell</h1>
        <p className="text-slate-600 mt-1">Welcome back, Admin</p>
      </div>

      {/* Stat Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard
          title="Total Users"
          value="1,234"
          icon={Users}
          trend="up"
          trendValue="12"
        />
        <StatCard
          title="Total Cars"
          value="567"
          icon={Car}
          trend="up"
          trendValue="8"
        />
        <StatCard
          title="Documents"
          value="89"
          icon={FileText}
          trend="down"
          trendValue="3"
        />
        <StatCard
          title="Revenue"
          value="$45.2K"
          icon={TrendingUp}
          trend="up"
          trendValue="15"
        />
      </div>

      {/* Component Examples */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card>
          <h3 className="text-lg font-semibold font-display text-slate-900 mb-4">Status Badges</h3>
          <div className="flex flex-wrap gap-2">
            <StatusBadge status="active" />
            <StatusBadge status="pending" />
            <StatusBadge status="verified" />
            <StatusBadge status="rejected" />
            <StatusBadge status="completed" />
            <StatusBadge status="cancelled" />
            <StatusBadge status="suspended" />
            <StatusBadge status="blocked" />
          </div>
        </Card>

        <Card>
          <h3 className="text-lg font-semibold font-display text-slate-900 mb-4">Score Gauges</h3>
          <div className="flex items-center gap-6">
            <ScoreGauge value={95} size="sm" />
            <ScoreGauge value={75} size="md" />
            <ScoreGauge value={45} size="lg" />
            <ScoreGauge value={25} size="md" />
          </div>
        </Card>

        <Card>
          <h3 className="text-lg font-semibold font-display text-slate-900 mb-4">Buttons</h3>
          <div className="flex flex-wrap gap-2">
            <Button variant="primary">Primary</Button>
            <Button variant="secondary">Secondary</Button>
            <Button variant="danger">Danger</Button>
            <Button variant="ghost">Ghost</Button>
            <Button loading>Loading</Button>
          </div>
        </Card>

        <Card>
          <h3 className="text-lg font-semibold font-display text-slate-900 mb-4">Button Sizes</h3>
          <div className="flex items-center gap-2">
            <Button size="sm">Small</Button>
            <Button size="md">Medium</Button>
            <Button size="lg">Large</Button>
          </div>
        </Card>
      </div>

      {/* Test Card */}
      <Card>
        <h3 className="text-lg font-semibold font-display text-slate-900 mb-2">Layout Shell Test</h3>
        <p className="text-slate-600">
          This is a test page to verify the foundation components are working correctly.
          The sidebar should be responsive, the navbar should have the search and notification icons,
          and all components should use the new design tokens.
        </p>
      </Card>
    </div>
  );
};

export default TestShell;