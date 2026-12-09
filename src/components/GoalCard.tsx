import { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Plus, MoreVertical, Trash2, Edit, Target, Calendar, Flag, CheckCircle } from 'lucide-react';
import { cn } from '../utils/cn';
import { formatCurrency } from '../utils/currency';
import { formatShortDate, formatRelativeDate, isOverdue } from '../utils/date';
import { ProgressBar } from './ui/ProgressBar';
import { Button } from './ui/Button';
import { Card, CardContent, CardHeader, CardTitle } from './ui/Card';
import { Modal, ConfirmDialog } from './ui/Modal';
import type { SavingsGoal, Milestone } from '../types';
import { useReducedMotion } from '../hooks/useReducedMotion';
import { staggerContainer, staggerItem, celebrationVariants, springConfig, buttonVariants } from '../utils/animations';

interface GoalCardProps {
  goal: SavingsGoal;
  onEdit: (goal: SavingsGoal) => void;
  onDelete: (goalId: string) => void;
  onContribute: (goalId: string, amount: number, milestoneId?: string) => void;
  onAddMilestone: (goalId: string) => void;
  onToggleMilestone: (goalId: string, milestoneId: string) => void;
}

export function GoalCard({
  goal,
  onEdit,
  onDelete,
  onContribute,
  onAddMilestone,
  onToggleMilestone,
}: GoalCardProps) {
  const reducedMotion = useReducedMotion();
  const [showMenu, setShowMenu] = useState(false);
  const [showContribute, setShowContribute] = useState(false);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const [contributeAmount, setContributeAmount] = useState('');
  const [selectedMilestone, setSelectedMilestone] = useState<string | null>(null);
  const [showCelebration, setShowCelebration] = useState(false);

  const progress = goal.targetAmount > 0 ? (goal.currentAmount / goal.targetAmount) * 100 : 0;
  const isCompleted = goal.completed;
  const overdue = isOverdue(goal.targetDate) && !isCompleted;

  const sortedMilestones = [...goal.milestones].sort((a, b) => a.order - b.order);
  const completedMilestones = sortedMilestones.filter(m => m.completed).length;
  const totalMilestones = sortedMilestones.length;

  const handleContribute = (e: React.FormEvent) => {
    e.preventDefault();
    const amount = parseFloat(contributeAmount);
    if (isNaN(amount) || amount <= 0) return;

    onContribute(goal.id, amount, selectedMilestone || undefined);
    setContributeAmount('');
    setSelectedMilestone(null);
    setShowContribute(false);

    // Trigger celebration if goal completed
    if (!isCompleted && goal.currentAmount + amount >= goal.targetAmount) {
      setShowCelebration(true);
      setTimeout(() => setShowCelebration(false), 3000);
    }
  };

  const handleMilestoneToggle = (milestone: Milestone) => {
    onToggleMilestone(goal.id, milestone.id);
    if (!milestone.completed && milestone.currentAmount >= milestone.targetAmount) {
      setShowCelebration(true);
      setTimeout(() => setShowCelebration(false), 2000);
    }
  };

  const formatAmount = (amount: number) => formatCurrency(amount, goal.currency as any, { showCode: true });

  return (
    <motion.div
      layout
      variants={staggerItem}
      className="relative"
    >
      <Card variant="default" padding="md" className="relative">
        {showCelebration && (
          <motion.div
            className="absolute inset-0 bg-secondary/10 rounded-card"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.5 }}
          />
        )}
        <CardHeader>
          <div className="flex items-start justify-between gap-4">
            <div className="flex items-center gap-3">
              <motion.div
                className={cn('w-10 h-10 rounded-lg flex items-center justify-center', `bg-[${goal.color}]/10`)}
                whileHover={{ scale: 1.05, rotate: 5 }}
                transition={springConfig.gentle}
              >
                <Target className="w-5 h-5" style={{ color: goal.color }} />
              </motion.div>
              <div>
                <CardTitle className="text-headline-sm">{goal.name}</CardTitle>
                {goal.description && (
                  <p className="text-body-sm text-text-secondary mt-0.5 line-clamp-1">{goal.description}</p>
                )}
              </div>
            </div>
            <motion.button
              variants={buttonVariants}
              initial="initial"
              whileHover="hover"
              whileTap="tap"
              onClick={() => setShowMenu(!showMenu)}
              className="btn-ghost btn-icon"
              aria-label="More options"
            >
              <MoreVertical className="w-4 h-4" />
            </motion.button>
          </div>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {/* Main Progress */}
            <div>
              <div className="flex items-center justify-between mb-2">
                <div>
                  <span className="text-currency-lg font-mono tabular-nums text-text-primary">{formatAmount(goal.currentAmount)}</span>
                  <span className="text-body-md text-text-secondary ml-2">/ {formatAmount(goal.targetAmount)}</span>
                </div>
                <motion.span
                  className="text-label-ledger font-medium"
                  style={{ color: goal.color }}
                  animate={{ scale: [1, 1.05, 1] }}
                  transition={{ duration: 1.5, repeat: Infinity, repeatDelay: 3 }}
                >
                  {Math.round(progress)}%
                </motion.span>
              </div>
              <ProgressBar value={progress} color="custom" customColor={goal.color} height={8} animated={!reducedMotion} />
            </div>

            {/* Milestones */}
            {totalMilestones > 0 && (
              <motion.div
                variants={staggerContainer}
                className="space-y-2"
              >
                <div className="flex items-center justify-between">
                  <span className="text-body-sm font-medium text-text-secondary">Milestones</span>
                  <span className="text-body-sm text-text-muted">{completedMilestones}/{totalMilestones}</span>
                </div>
                <AnimatePresence>
                  {sortedMilestones.map((milestone) => (
                    <motion.div
                      key={milestone.id}
                      variants={staggerItem}
                      className="flex items-center gap-3 p-3 rounded-base bg-surface-elevated/50 border border-border/50 surface-hover"
                      whileHover={{ x: 4 }}
                      transition={springConfig.gentle}
                    >
                      <motion.button
                        onClick={() => handleMilestoneToggle(milestone)}
                        variants={buttonVariants}
                        initial="initial"
                        whileHover="hover"
                        whileTap="tap"
                        className={cn(
                          'w-5 h-5 rounded-base border-2 flex items-center justify-center transition-all',
                          milestone.completed
                            ? 'bg-secondary border-secondary text-text-inverse'
                            : 'border-border text-transparent hover:border-secondary hover:bg-secondary/10'
                        )}
                        aria-label={milestone.completed ? 'Mark incomplete' : 'Mark complete'}
                        aria-pressed={milestone.completed}
                      >
                        <motion.div
                          animate={{ scale: milestone.completed ? 1 : 0, rotate: milestone.completed ? 0 : -90 }}
                          transition={springConfig.bouncy}
                        >
                          <CheckCircle className="w-4 h-4" />
                        </motion.div>
                      </motion.button>
                      <div className="flex-1 min-w-0">
                        <motion.p
                          className={cn('text-body-sm font-medium', milestone.completed ? 'line-through text-text-muted' : 'text-text-primary')}
                          animate={{ color: milestone.completed ? 'var(--color-text-muted)' : 'var(--color-text-primary)' }}
                        >
                          {milestone.title}
                        </motion.p>
                        <ProgressBar
                          value={(milestone.currentAmount / milestone.targetAmount) * 100}
                          height={4}
                          showLabel={false}
                          color="custom"
                          customColor={goal.color}
                          animated={!reducedMotion}
                        />
                      </div>
                      <span className={cn('text-label-ledger', milestone.completed ? 'text-secondary' : 'text-text-muted')}>
                        {Math.round((milestone.currentAmount / milestone.targetAmount) * 100)}%
                      </span>
                    </motion.div>
                  ))}
                </AnimatePresence>
                <Button variant="ghost" size="sm" onClick={() => onAddMilestone(goal.id)} className="w-full justify-start">
                  <Plus className="w-4 h-4" />
                  Add Milestone
                </Button>
              </motion.div>
            )} else {
              <Button variant="ghost" size="sm" onClick={() => onAddMilestone(goal.id)} className="w-full justify-center py-3 surface-hover">
                <Plus className="w-4 h-4" />
                Add your first milestone
              </Button>
            }

            {/* Meta Info */}
            <div className="flex items-center justify-between text-body-sm text-text-muted pt-2 border-t border-border/50">
              <div className="flex items-center gap-2">
                <Calendar className="w-3.5 h-3.5" />
                <span>{formatShortDate(goal.targetDate)}</span>
                <span className="text-border mx-1">•</span>
                <motion.span
                  className={cn(overdue ? 'text-destructive' : '')}
                  animate={{ color: overdue ? 'var(--color-destructive)' : 'var(--color-text-muted)' }}
                >
                  {overdue ? 'Overdue' : formatRelativeDate(goal.targetDate)}
                </motion.span>
              </div>
              <div className="flex items-center gap-2">
                <Flag className="w-3.5 h-3.5" />
                <span>{totalMilestones} milestone{totalMilestones !== 1 ? 's' : ''}</span>
              </div>
            </div>

            {/* Actions */}
            <div className="flex gap-2 pt-2">
              <motion.button
                variants={buttonVariants}
                initial="initial"
                whileHover="hover"
                whileTap="tap"
                className="btn btn-secondary flex-1"
                onClick={() => setShowContribute(true)}
              >
                <Plus className="w-4 h-4" />
                Add Savings
              </motion.button>
              <motion.button
                variants={buttonVariants}
                initial="initial"
                whileHover="hover"
                whileTap="tap"
                className="btn-ghost"
                onClick={() => onEdit(goal)}
                aria-label="Edit goal"
              >
                <Edit className="w-4 h-4" />
              </motion.button>
            </div>
          </div>
        </CardContent>

        {/* Contribute Modal */}
        <Modal
          isOpen={showContribute}
          onClose={() => setShowContribute(false)}
          title="Add Savings"
          description={`Add money to ${goal.name}`}
          size="sm"
        >
          <form onSubmit={handleContribute} className="space-y-4">
            <div>
              <label htmlFor="amount" className="label">Amount</label>
              <input
                id="amount"
                type="number"
                step="0.01"
                min="0.01"
                value={contributeAmount}
                onChange={e => setContributeAmount(e.target.value)}
                className="input text-currency-lg font-mono tabular-nums"
                placeholder="0.00"
                autoFocus
              />
            </div>
            {totalMilestones > 0 && (
              <div>
                <label className="label">Apply to milestone (optional)</label>
                <select
                  value={selectedMilestone || ''}
                  onChange={e => setSelectedMilestone(e.target.value || null)}
                  className="input"
                >
                  <option value="">Main goal only</option>
                  {sortedMilestones.map(m => (
                    <option key={m.id} value={m.id}>
                      {m.title} ({formatAmount(m.targetAmount - m.currentAmount)} remaining)
                    </option>
                  ))}
                </select>
              </div>
            )}
            <div className="flex gap-2 pt-2">
              <Button variant="secondary" type="button" onClick={() => setShowContribute(false)} className="flex-1">
                Cancel
              </Button>
              <Button type="submit" className="flex-1">
                Add Savings
              </Button>
            </div>
          </form>
        </Modal>

        {/* Delete Confirmation */}
        <ConfirmDialog
          isOpen={showDeleteConfirm}
          onClose={() => setShowDeleteConfirm(false)}
          onConfirm={() => {
            onDelete(goal.id);
            setShowDeleteConfirm(false);
          }}
          title="Delete Goal"
          description={`Are you sure you want to delete "${goal.name}"? This action cannot be undone.`}
          confirmText="Delete"
          variant="destructive"
        />

        {/* Celebration */}
        <AnimatePresence>
          {showCelebration && (
            <motion.div
              className="absolute inset-0 flex items-center justify-center pointer-events-none z-10"
              initial="initial"
              animate="animate"
              exit="exit"
              variants={celebrationVariants}
            >
              <div className="text-6xl">🎉</div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Dropdown Menu */}
        {showMenu && (
          <div className="fixed inset-0 z-40" onClick={() => setShowMenu(false)} />
        )}
        {showMenu && (
          <motion.div
            className="fixed right-4 top-20 z-50 surface-elevated rounded-card shadow-elevation-3 border border-border py-1 min-w-[160px]"
            initial={{ opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
          >
            <motion.button
              onClick={() => { onEdit(goal); setShowMenu(false); }}
              variants={buttonVariants}
              initial="initial"
              whileHover="hover"
              whileTap="tap"
              className="w-full px-4 py-2 text-left text-body-md text-text-primary flex items-center gap-2"
            >
              <Edit className="w-4 h-4" />
              Edit Goal
            </motion.button>
            <motion.button
              onClick={() => { setShowDeleteConfirm(true); setShowMenu(false); }}
              variants={buttonVariants}
              initial="initial"
              whileHover="hover"
              whileTap="tap"
              className="w-full px-4 py-2 text-left text-body-md text-destructive flex items-center gap-2"
            >
              <Trash2 className="w-4 h-4" />
              Delete Goal
            </motion.button>
          </motion.div>
        )}
      </Card>
    </motion.div>
  );
}