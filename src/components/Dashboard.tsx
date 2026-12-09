import { useState, useMemo } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Plus, Filter, BarChart2, Target, TrendingUp, ArrowUpDown, ChevronDown, Calendar } from 'lucide-react';
import { cn } from '../utils/cn';
import { formatCurrency } from '../utils/currency';
import { CURRENCIES, type CurrencyCode } from '../types';
import { CircularProgress } from './ui/ProgressBar';
import { Button } from './ui/Button';
import { Card, CardContent } from './ui/Card';
import { GoalCard } from './GoalCard';
import { GoalForm } from './GoalForm';
import { useGoals } from '../hooks/useGoals';
import { useToastHelpers } from './ui/Toast';
import { staggerContainer, staggerItem, springConfig } from '../utils/animations';

type SortOption = 'progress' | 'date' | 'amount' | 'name';
type FilterOption = 'all' | 'active' | 'completed';

export function Dashboard() {
  const { success } = useToastHelpers();
  const {
    goals,
    settings,
    activeGoals,
    totalSaved,
    totalTarget,
    overallProgress,
    addGoal,
    editGoal,
    removeGoal,
    addGoalMilestone,
    editMilestone,
    contribute,
    updateSettings,
    sortedGoals,
  } = useGoals();

  const [showCreateGoal, setShowCreateGoal] = useState(false);
  const [editingGoal, setEditingGoal] = useState<typeof goals[0] | null>(null);
  const [sortBy, setSortBy] = useState<SortOption>('progress');
  const [filterBy, setFilterBy] = useState<FilterOption>('all');
  const [showSortMenu, setShowSortMenu] = useState(false);
  const [showCurrencyMenu, setShowCurrencyMenu] = useState(false);

  const filteredGoals = useMemo(() => {
    let result = sortedGoals(sortBy);
    if (filterBy === 'active') result = result.filter(g => !g.completed);
    if (filterBy === 'completed') result = result.filter(g => g.completed);
    return result;
  }, [goals, sortBy, filterBy, sortedGoals]);

  const currency = CURRENCIES[settings.currency as CurrencyCode] || CURRENCIES.USD;

  const handleCreateGoal = (data: any) => {
    const goal = addGoal(data);
    success('Goal Created', `"${goal.name}" has been created!`);
  };

  const handleEditGoal = (goal: typeof goals[0]) => {
    setEditingGoal(goal);
  };

  const handleUpdateGoal = (data: any) => {
    if (editingGoal) {
      editGoal(editingGoal.id, data);
      success('Goal Updated', `"${data.name}" has been updated!`);
      setEditingGoal(null);
    }
  };

  const handleDeleteGoal = (goalId: string) => {
    const goal = goals.find(g => g.id === goalId);
    removeGoal(goalId);
    if (goal) {
      success('Goal Deleted', `"${goal.name}" has been deleted.`);
    }
  };

  const handleAddMilestone = (goalId: string) => {
    addGoalMilestone(goalId, {
      title: '',
      targetAmount: 0,
      targetDate: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
    });
  };

  const handleToggleMilestone = (goalId: string, milestoneId: string) => {
    const goal = goals.find(g => g.id === goalId);
    const milestone = goal?.milestones.find(m => m.id === milestoneId);
    if (goal && milestone) {
      editMilestone(goalId, milestoneId, { completed: !milestone.completed });
    }
  };

  const handleContribute = (goalId: string, amount: number, milestoneId?: string) => {
    contribute(goalId, amount, milestoneId);
    success('Savings Added', `${formatCurrency(amount, settings.currency as CurrencyCode, { showCode: true })} added to your goal!`);
  };

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="sticky top-0 z-40 bg-background/80 backdrop-blur-lg border-b border-border">
        <div className="max-w-6xl mx-auto px-4 py-4">
          <div className="flex items-center justify-between gap-4 flex-wrap">
            <div className="flex items-center gap-3">
              <motion.div
                className="w-10 h-10 rounded-lg bg-primary flex items-center justify-center"
                initial={{ scale: 0, rotate: -90 }}
                animate={{ scale: 1, rotate: 0 }}
                transition={springConfig.bouncy}
              >
                <Target className="w-5 h-5 text-text-on-primary" />
              </motion.div>
              <div>
                <h1 className="text-display font-display text-text-primary">Savings Goals</h1>
                <p className="text-body-sm text-text-secondary">Track your progress, achieve your dreams</p>
              </div>
            </div>

            <div className="flex items-center gap-3">
              {/* Currency Selector */}
              <div className="relative">
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => setShowCurrencyMenu(!showCurrencyMenu)}
                  leftIcon={<span className="text-body-lg">{currency.symbol}</span>}
                  rightIcon={<ChevronDown className="w-4 h-4" />}
                  aria-label="Select currency"
                >
                  {currency.code}
                </Button>
                {showCurrencyMenu && (
                  <>
                    <div className="fixed inset-0 z-40" onClick={() => setShowCurrencyMenu(false)} />
                    <motion.div
                      className="absolute right-0 top-full z-50 mt-2 surface-elevated rounded-card shadow-elevation-3 border border-border py-1 min-w-[180px]"
                      initial={{ opacity: 0, y: -8 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -8 }}
                    >
                      {Object.entries(CURRENCIES).map(([code, curr]) => (
                        <button
                          key={code}
                          onClick={() => {
                            updateSettings({ currency: code as CurrencyCode });
                            setShowCurrencyMenu(false);
                          }}
                          className={cn(
                            'w-full px-4 py-2 text-left text-body-md flex items-center gap-3',
                            settings.currency === code ? 'bg-primary/10 text-primary' : 'text-text-primary hover:bg-surface-hover'
                          )}
                        >
                          <span className="text-body-lg">{curr.symbol}</span>
                          <span>{curr.name} ({code})</span>
                          {settings.currency === code && <TrendingUp className="w-4 h-4 ml-auto" />}
                        </button>
                      ))}
                    </motion.div>
                  </>
                )}
              </div>

              {/* Sort/Filter */}
              <div className="flex items-center gap-2">
                <Button variant="ghost" size="sm" onClick={() => setShowSortMenu(!showSortMenu)} aria-label="Sort and filter">
                  <Filter className="w-5 h-5" />
                </Button>
                {showSortMenu && (
                  <>
                    <div className="fixed inset-0 z-40" onClick={() => setShowSortMenu(false)} />
                    <motion.div
                      className="absolute right-0 top-full z-50 mt-2 surface-elevated rounded-card shadow-elevation-3 border border-border py-1 min-w-[200px]"
                      initial={{ opacity: 0, y: -8 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -8 }}
                    >
                      <div className="px-4 py-2 border-b border-border">
                        <p className="text-label-ledger text-text-secondary uppercase tracking-wider">Sort by</p>
                      </div>
                      {(['progress', 'date', 'amount', 'name'] as SortOption[]).map(option => (
                        <button
                          key={option}
                          onClick={() => { setSortBy(option); setShowSortMenu(false); }}
                          className={cn(
                            'w-full px-4 py-2 text-left text-body-md flex items-center gap-2',
                            sortBy === option ? 'bg-primary/10 text-primary' : 'text-text-primary hover:bg-surface-hover'
                          )}
                        >
                          {option === 'progress' && <TrendingUp className="w-4 h-4" />}
                          {option === 'date' && <Calendar className="w-4 h-4" />}
                          {option === 'amount' && <BarChart2 className="w-4 h-4" />}
                          {option === 'name' && <ArrowUpDown className="w-4 h-4" />}
                          {option.charAt(0).toUpperCase() + option.slice(1)}
                          {sortBy === option && <TrendingUp className="w-4 h-4 ml-auto" />}
                        </button>
                      ))}
                      <div className="px-4 py-2 border-t border-border">
                        <p className="text-label-ledger text-text-secondary uppercase tracking-wider mb-2">Filter</p>
                        {(['all', 'active', 'completed'] as FilterOption[]).map(option => (
                          <button
                            key={option}
                            onClick={() => { setFilterBy(option); setShowSortMenu(false); }}
                            className={cn(
                              'w-full px-4 py-2 text-left text-body-md flex items-center gap-2',
                              filterBy === option ? 'bg-primary/10 text-primary' : 'text-text-primary hover:bg-surface-hover'
                            )}
                          >
                            {option.charAt(0).toUpperCase() + option.slice(1)}
                            {filterBy === option && <TrendingUp className="w-4 h-4 ml-auto" />}
                          </button>
                        ))}
                      </div>
                    </motion.div>
                  </>
                )}
              </div>

              {/* Create Goal Button */}
              <Button
                variant="primary"
                size="lg"
                onClick={() => setShowCreateGoal(true)}
                leftIcon={<Plus className="w-5 h-5" />}
              >
                New Goal
              </Button>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-6xl mx-auto px-4 py-6">
        {/* Summary Cards */}
        <motion.div
          variants={staggerContainer}
          className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-6"
        >
          <motion.div variants={staggerItem}>
            <Card variant="elevated" padding="md">
              <CardContent className="pt-0">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-body-sm text-text-secondary">Total Saved</p>
                    <p className="text-currency-hero font-mono tabular-nums text-text-primary mt-1">
                      {formatCurrency(totalSaved, settings.currency as CurrencyCode, { showCode: true })}
                    </p>
                  </div>
                  <div className="w-12 h-12 rounded-lg bg-primary/10 flex items-center justify-center">
                    <TrendingUp className="w-6 h-6 text-primary" />
                  </div>
                </div>
              </CardContent>
            </Card>
          </motion.div>

          <motion.div variants={staggerItem}>
            <Card variant="elevated" padding="md">
              <CardContent className="pt-0">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-body-sm text-text-secondary">Total Target</p>
                    <p className="text-currency-hero font-mono tabular-nums text-text-primary mt-1">
                      {formatCurrency(totalTarget, settings.currency as CurrencyCode, { showCode: true })}
                    </p>
                  </div>
                  <div className="w-12 h-12 rounded-lg bg-secondary/10 flex items-center justify-center">
                    <Target className="w-6 h-6 text-secondary" />
                  </div>
                </div>
              </CardContent>
            </Card>
          </motion.div>

          <motion.div variants={staggerItem}>
            <Card variant="elevated" padding="md">
              <CardContent className="pt-0">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-body-sm text-text-secondary">Overall Progress</p>
                    <p className="text-currency-hero font-mono tabular-nums text-text-primary mt-1">{overallProgress}%</p>
                  </div>
                  <CircularProgress value={overallProgress} size={56} strokeWidth={5} color="secondary" showValue={false} />
                </div>
              </CardContent>
            </Card>
          </motion.div>

          <motion.div variants={staggerItem}>
            <Card variant="elevated" padding="md">
              <CardContent className="pt-0">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-body-sm text-text-secondary">Active Goals</p>
                    <p className="text-currency-hero font-mono tabular-nums text-text-primary mt-1">{activeGoals.length}</p>
                  </div>
                  <div className="w-12 h-12 rounded-lg bg-tertiary/10 flex items-center justify-center">
                    <Target className="w-6 h-6 text-tertiary" />
                  </div>
                </div>
              </CardContent>
            </Card>
          </motion.div>
        </motion.div>

        {/* Goals List */}
        <AnimatePresence mode="wait">
          {filteredGoals.length > 0 ? (
            <motion.div
              key="goals-list"
              variants={staggerContainer}
              className="space-y-4"
            >
              {filteredGoals.map((goal) => (
                <motion.div key={goal.id} variants={staggerItem}>
                  <GoalCard
                    goal={goal}
                    onEdit={handleEditGoal}
                    onDelete={handleDeleteGoal}
                    onContribute={handleContribute}
                    onAddMilestone={handleAddMilestone}
                    onToggleMilestone={handleToggleMilestone}
                  />
                </motion.div>
              ))}
            </motion.div>
          ) : (
            <motion.div
              key="empty-state"
              variants={staggerItem}
              className="empty-state"
            >
              <Target className="empty-state-icon" />
              <h2 className="empty-state-title">No goals yet</h2>
              <p className="empty-state-description">
                {filterBy === 'all'
                  ? 'Create your first savings goal to start tracking your progress'
                  : filterBy === 'active'
                  ? 'No active goals. Create a new goal or check completed goals.'
                  : 'No completed goals yet. Keep saving to reach your targets!'}
              </p>
              <Button size="lg" className="mt-4" onClick={() => setShowCreateGoal(true)}>
                <Plus className="w-4 h-4" />
                Create Your First Goal
              </Button>
            </motion.div>
          )}
        </AnimatePresence>
      </main>

      {/* Create/Edit Goal Modal */}
      <GoalForm
        isOpen={showCreateGoal}
        onClose={() => setShowCreateGoal(false)}
        onSubmit={handleCreateGoal}
        submitLabel="Create Goal"
      />

      <GoalForm
        isOpen={!!editingGoal}
        onClose={() => setEditingGoal(null)}
        onSubmit={handleUpdateGoal}
        initialData={editingGoal || undefined}
        isEditing
        submitLabel="Save Changes"
      />
    </div>
  );
}