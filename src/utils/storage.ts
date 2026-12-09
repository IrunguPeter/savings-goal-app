import type { SavingsGoal, Milestone, AppSettings, GoalFormData } from '../types';
import { DEFAULT_SETTINGS } from '../types';
import { format } from 'date-fns';

const STORAGE_KEYS = {
  GOALS: 'savings-goals',
  SETTINGS: 'savings-settings',
  VERSION: 'savings-version',
} as const;

function generateId(): string {
  return crypto.randomUUID?.() || `${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
}

export function loadGoals(): SavingsGoal[] {
  try {
    const data = localStorage.getItem(STORAGE_KEYS.GOALS);
    if (!data) return [];
    const parsed = JSON.parse(data);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function saveGoals(goals: SavingsGoal[]): void {
  try {
    localStorage.setItem(STORAGE_KEYS.GOALS, JSON.stringify(goals));
  } catch (error) {
    console.error('Failed to save goals:', error);
  }
}

export function loadSettings(): AppSettings {
  try {
    const data = localStorage.getItem(STORAGE_KEYS.SETTINGS);
    if (!data) return DEFAULT_SETTINGS;
    const parsed = JSON.parse(data);
    return { ...DEFAULT_SETTINGS, ...parsed };
  } catch {
    return DEFAULT_SETTINGS;
  }
}

export function saveSettings(settings: AppSettings): void {
  try {
    localStorage.setItem(STORAGE_KEYS.SETTINGS, JSON.stringify(settings));
  } catch (error) {
    console.error('Failed to save settings:', error);
  }
}

export function createGoal(formData: GoalFormData): SavingsGoal {
  const now = new Date().toISOString();
  const milestones: Milestone[] = formData.milestones.map((m, index) => ({
    ...m,
    id: generateId(),
    goalId: '', // Will be set after goal creation
    currentAmount: 0,
    completed: false,
    order: index,
    createdAt: now,
  }));

  const goal: SavingsGoal = {
    id: generateId(),
    name: formData.name,
    description: formData.description,
    targetAmount: formData.targetAmount,
    currentAmount: 0,
    currency: formData.currency,
    startDate: format(new Date(), 'yyyy-MM-dd'),
    targetDate: formData.targetDate,
    color: formData.color,
    icon: formData.icon,
    milestones,
    createdAt: now,
    updatedAt: now,
    completed: false,
  };

  // Set goalId on milestones
  goal.milestones.forEach(m => { m.goalId = goal.id; });

  return goal;
}

export function updateGoal(goals: SavingsGoal[], goalId: string, updates: Partial<SavingsGoal>): SavingsGoal[] {
  return goals.map(goal =>
    goal.id === goalId
      ? { ...goal, ...updates, updatedAt: new Date().toISOString() }
      : goal
  );
}

export function deleteGoal(goals: SavingsGoal[], goalId: string): SavingsGoal[] {
  return goals.filter(goal => goal.id !== goalId);
}

export function addMilestone(goals: SavingsGoal[], goalId: string, milestone: Omit<Milestone, 'id' | 'goalId' | 'currentAmount' | 'completed' | 'completedAt' | 'createdAt' | 'order'>): SavingsGoal[] {
  return goals.map(goal => {
    if (goal.id !== goalId) return goal;

    const newMilestone: Milestone = {
      ...milestone,
      id: generateId(),
      goalId,
      currentAmount: 0,
      completed: false,
      order: goal.milestones.length,
      createdAt: new Date().toISOString(),
    };

    return {
      ...goal,
      milestones: [...goal.milestones, newMilestone],
      updatedAt: new Date().toISOString(),
    };
  });
}

export function updateMilestone(goals: SavingsGoal[], goalId: string, milestoneId: string, updates: Partial<Milestone>): SavingsGoal[] {
  return goals.map(goal => {
    if (goal.id !== goalId) return goal;

    const milestoneIndex = goal.milestones.findIndex(m => m.id === milestoneId);
    if (milestoneIndex === -1) return goal;

    const updatedMilestones = [...goal.milestones];
    updatedMilestones[milestoneIndex] = {
      ...updatedMilestones[milestoneIndex],
      ...updates,
    };

    // Check if all milestones are completed
    const allCompleted = updatedMilestones.every(m => m.completed);
    const completedAt = allCompleted && !goal.completed ? new Date().toISOString() : goal.completedAt;

    return {
      ...goal,
      milestones: updatedMilestones,
      completed: allCompleted,
      completedAt,
      updatedAt: new Date().toISOString(),
    };
  });
}

export function deleteMilestone(goals: SavingsGoal[], goalId: string, milestoneId: string): SavingsGoal[] {
  return goals.map(goal => {
    if (goal.id !== goalId) return goal;

    const updatedMilestones = goal.milestones.filter(m => m.id !== milestoneId);
    // Reorder
    updatedMilestones.forEach((m, index) => { m.order = index; });

    return {
      ...goal,
      milestones: updatedMilestones,
      updatedAt: new Date().toISOString(),
    };
  });
}

export function reorderMilestones(goals: SavingsGoal[], goalId: string, milestoneIds: string[]): SavingsGoal[] {
  return goals.map(goal => {
    if (goal.id !== goalId) return goal;

    const milestoneMap = new Map(goal.milestones.map(m => [m.id, m]));
    const reordered = milestoneIds.map((id, index) => {
      const milestone = milestoneMap.get(id)!;
      return { ...milestone, order: index };
    });

    return {
      ...goal,
      milestones: reordered,
      updatedAt: new Date().toISOString(),
    };
  });
}

export function addContribution(goals: SavingsGoal[], goalId: string, amount: number, milestoneId?: string): SavingsGoal[] {
  return goals.map(goal => {
    if (goal.id !== goalId) return goal;

    const newCurrentAmount = goal.currentAmount + amount;
    const completed = newCurrentAmount >= goal.targetAmount;
    const completedAt = completed && !goal.completed ? new Date().toISOString() : goal.completedAt;

    let updatedMilestones = goal.milestones;
    if (milestoneId) {
      updatedMilestones = goal.milestones.map(m => {
        if (m.id !== milestoneId) return m;
        const newAmount = Math.min(m.currentAmount + amount, m.targetAmount);
        const milestoneCompleted = newAmount >= m.targetAmount;
        return {
          ...m,
          currentAmount: newAmount,
          completed: milestoneCompleted,
          completedAt: milestoneCompleted && !m.completed ? new Date().toISOString() : m.completedAt,
        };
      });
    }

    // Check if all milestones completed
    const allMilestonesCompleted = updatedMilestones.every(m => m.completed);
    const finalCompleted = completed || allMilestonesCompleted;

    return {
      ...goal,
      currentAmount: newCurrentAmount,
      milestones: updatedMilestones,
      completed: finalCompleted,
      completedAt: finalCompleted && !goal.completed ? new Date().toISOString() : completedAt,
      updatedAt: new Date().toISOString(),
    };
  });
}

export function getTotalSaved(goals: SavingsGoal[]): number {
  return goals.reduce((sum, goal) => sum + goal.currentAmount, 0);
}

export function getTotalTarget(goals: SavingsGoal[]): number {
  return goals.reduce((sum, goal) => sum + goal.targetAmount, 0);
}

export function getActiveGoals(goals: SavingsGoal[]): SavingsGoal[] {
  return goals.filter(goal => !goal.completed);
}

export function getCompletedGoals(goals: SavingsGoal[]): SavingsGoal[] {
  return goals.filter(goal => goal.completed);
}

export function sortGoals(goals: SavingsGoal[], sortBy: 'progress' | 'date' | 'amount' | 'name' = 'progress'): SavingsGoal[] {
  return [...goals].sort((a, b) => {
    switch (sortBy) {
      case 'progress': {
        const progressA = a.targetAmount > 0 ? (a.currentAmount / a.targetAmount) * 100 : 0;
        const progressB = b.targetAmount > 0 ? (b.currentAmount / b.targetAmount) * 100 : 0;
        return progressB - progressA;
      }
      case 'date':
        return new Date(a.targetDate).getTime() - new Date(b.targetDate).getTime();
      case 'amount':
        return b.targetAmount - a.targetAmount;
      case 'name':
        return a.name.localeCompare(b.name);
      default:
        return 0;
    }
  });
}