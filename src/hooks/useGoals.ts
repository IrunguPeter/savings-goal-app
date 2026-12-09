import { useState, useCallback, useEffect } from 'react';
import type { SavingsGoal, Milestone, GoalFormData, AppSettings } from '../types';
import { DEFAULT_SETTINGS } from '../types';
import {
  loadGoals,
  saveGoals,
  loadSettings,
  saveSettings,
  createGoal,
  updateGoal,
  deleteGoal,
  addMilestone,
  updateMilestone,
  deleteMilestone,
  reorderMilestones,
  addContribution,
  sortGoals,
  getTotalSaved,
  getTotalTarget,
  getActiveGoals,
  getCompletedGoals,
} from '../utils/storage';

export function useGoals() {
  const [goals, setGoals] = useState<SavingsGoal[]>([]);
  const [settings, setSettings] = useState<AppSettings>(DEFAULT_SETTINGS);
  const [isLoading, setIsLoading] = useState(true);

  // Load initial data
  useEffect(() => {
    const loadedGoals = loadGoals();
    const loadedSettings = loadSettings();
    setGoals(loadedGoals);
    setSettings(loadedSettings);
    setIsLoading(false);
  }, []);

  // Save goals whenever they change
  useEffect(() => {
    if (!isLoading) {
      saveGoals(goals);
    }
  }, [goals, isLoading]);

  // Save settings whenever they change
  useEffect(() => {
    if (!isLoading) {
      saveSettings(settings);
    }
  }, [settings, isLoading]);

  const addGoal = useCallback((formData: GoalFormData) => {
    const newGoal = createGoal(formData);
    setGoals(prev => [newGoal, ...prev]);
    return newGoal;
  }, []);

  const editGoal = useCallback((goalId: string, updates: Partial<SavingsGoal>) => {
    setGoals(prev => updateGoal(prev, goalId, updates));
  }, []);

  const removeGoal = useCallback((goalId: string) => {
    setGoals(prev => deleteGoal(prev, goalId));
  }, []);

  const addGoalMilestone = useCallback((goalId: string, milestone: Omit<Milestone, 'id' | 'goalId' | 'currentAmount' | 'completed' | 'completedAt' | 'createdAt' | 'order'>) => {
    setGoals(prev => addMilestone(prev, goalId, milestone));
  }, []);

  const editMilestone = useCallback((goalId: string, milestoneId: string, updates: Partial<Milestone>) => {
    setGoals(prev => updateMilestone(prev, goalId, milestoneId, updates));
  }, []);

  const removeMilestone = useCallback((goalId: string, milestoneId: string) => {
    setGoals(prev => deleteMilestone(prev, goalId, milestoneId));
  }, []);

  const reorderGoalMilestones = useCallback((goalId: string, milestoneIds: string[]) => {
    setGoals(prev => reorderMilestones(prev, goalId, milestoneIds));
  }, []);

  const contribute = useCallback((goalId: string, amount: number, milestoneId?: string) => {
    setGoals(prev => addContribution(prev, goalId, amount, milestoneId));
  }, []);

  const updateSettings = useCallback((newSettings: Partial<AppSettings>) => {
    setSettings(prev => ({ ...prev, ...newSettings }));
  }, []);

  const sortedGoals = useCallback((sortBy: 'progress' | 'date' | 'amount' | 'name' = 'progress') => {
    return sortGoals(goals, sortBy);
  }, [goals]);

  const activeGoals = getActiveGoals(goals);
  const completedGoals = getCompletedGoals(goals);
  const totalSaved = getTotalSaved(goals);
  const totalTarget = getTotalTarget(goals);
  const overallProgress = totalTarget > 0 ? Math.round((totalSaved / totalTarget) * 100) : 0;

  return {
    goals,
    settings,
    isLoading,
    activeGoals,
    completedGoals,
    totalSaved,
    totalTarget,
    overallProgress,
    addGoal,
    editGoal,
    removeGoal,
    addGoalMilestone,
    editMilestone,
    removeMilestone,
    reorderGoalMilestones,
    contribute,
    updateSettings,
    sortedGoals,
  };
}