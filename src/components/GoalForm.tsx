import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Plus, Trash2, GripVertical } from 'lucide-react';
import { cn } from '../utils/cn';
import { CURRENCIES, type CurrencyCode, GOAL_COLORS, GOAL_ICONS, type GoalFormData } from '../types';
import { format } from 'date-fns';
import { Input, Textarea } from './ui/Input';
import { Button } from './ui/Button';
import { Modal } from './ui/Modal';
import { staggerContainer, staggerItem } from '../utils/animations';

interface GoalFormProps {
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (data: GoalFormData) => void;
  initialData?: Partial<GoalFormData>;
  isEditing?: boolean;
  submitLabel?: string;
}

export function GoalForm({
  isOpen,
  onClose,
  onSubmit,
  initialData,
  isEditing = false,
  submitLabel = 'Create Goal',
}: GoalFormProps) {
  const [formData, setFormData] = useState<GoalFormData>({
    name: '',
    description: '',
    targetAmount: 0,
    currency: 'USD',
    targetDate: format(new Date(Date.now() + 30 * 24 * 60 * 60 * 1000), 'yyyy-MM-dd'),
    color: GOAL_COLORS[0],
    icon: GOAL_ICONS[0],
    milestones: [],
    ...initialData,
  });
  const [errors, setErrors] = useState<Partial<Record<keyof GoalFormData, string>>>({});

  // Reset form when modal opens/closes
  useEffect(() => {
    if (isOpen) {
      setFormData({
        name: '',
        description: '',
        targetAmount: 0,
        currency: 'USD',
        targetDate: format(new Date(Date.now() + 30 * 24 * 60 * 60 * 1000), 'yyyy-MM-dd'),
        color: GOAL_COLORS[0],
        icon: GOAL_ICONS[0],
        milestones: [],
        ...initialData,
      });
      setErrors({});
    }
  }, [isOpen, initialData]);

  const validate = (): boolean => {
    const newErrors: Partial<Record<keyof GoalFormData, string>> = {};

    if (!formData.name.trim()) {
      newErrors.name = 'Goal name is required';
    }

    if (formData.targetAmount <= 0) {
      newErrors.targetAmount = 'Target amount must be greater than 0';
    }

    if (!formData.targetDate) {
      newErrors.targetDate = 'Target date is required';
    } else if (new Date(formData.targetDate) <= new Date()) {
      newErrors.targetDate = 'Target date must be in the future';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (validate()) {
      onSubmit(formData);
      onClose();
    }
  };

  const updateField = <K extends keyof GoalFormData>(field: K, value: GoalFormData[K]) => {
    setFormData(prev => ({ ...prev, [field]: value }));
    if (errors[field]) {
      setErrors(prev => ({ ...prev, [field]: undefined }));
    }
  };

  const addMilestone = () => {
    setFormData(prev => ({
      ...prev,
      milestones: [
        ...prev.milestones,
        {
          title: '',
          targetAmount: 0,
          targetDate: formData.targetDate,
        },
      ],
    }));
  };

  const removeMilestone = (index: number) => {
    setFormData(prev => ({
      ...prev,
      milestones: prev.milestones.filter((_, i) => i !== index),
    }));
  };

  const updateMilestone = (index: number, field: 'title' | 'targetAmount' | 'targetDate', value: string | number) => {
    setFormData(prev => ({
      ...prev,
      milestones: prev.milestones.map((m, i) =>
        i === index ? { ...m, [field]: value } : m
      ),
    }));
  };

  const currencyOptions = Object.entries(CURRENCIES).map(([code, currency]) => (
    <option key={code} value={code}>
      {currency.symbol} {currency.name} ({code})
    </option>
  ));

  const iconOptions = GOAL_ICONS.map(icon => (
    <button
      key={icon}
      type="button"
      onClick={() => updateField('icon', icon)}
      className={cn(
        'w-10 h-10 rounded-base flex items-center justify-center border-2 transition-all',
        formData.icon === icon
          ? 'border-primary bg-primary/10'
          : 'border-border hover:border-primary/50'
      )}
      aria-label={icon}
      aria-pressed={formData.icon === icon}
    >
      <Icon name={icon} className="w-5 h-5" />
    </button>
  ));

  const colorOptions = GOAL_COLORS.map(color => (
    <button
      key={color}
      type="button"
      onClick={() => updateField('color', color)}
      className={cn(
        'w-10 h-10 rounded-base border-3 transition-all',
        formData.color === color
          ? 'border-white shadow-lg scale-110'
          : 'border-transparent hover:border-white/50'
      )}
      style={{ backgroundColor: color }}
      aria-label={color}
      aria-pressed={formData.color === color}
    />
  ));

  if (!isOpen) return null;

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={isEditing ? 'Edit Goal' : 'Create New Goal'}
      size="full"
      className="max-h-[90vh] overflow-y-auto"
    >
      <form onSubmit={handleSubmit} className="space-y-6">
        <motion.div
          variants={staggerContainer}
          className="space-y-4"
        >
          <motion.div variants={staggerItem}>
            <Input
              label="Goal Name"
              value={formData.name}
              onChange={e => updateField('name', e.target.value)}
              placeholder="e.g., Emergency Fund, Vacation, New Car"
              error={errors.name}
              autoFocus
            />
          </motion.div>

          <motion.div variants={staggerItem}>
            <Textarea
              label="Description (optional)"
              value={formData.description}
              onChange={e => updateField('description', e.target.value)}
              placeholder="Add details about this goal..."
              rows={3}
            />
          </motion.div>

          <motion.div variants={staggerItem} className="grid grid-cols-2 gap-4">
            <div>
              <label className="label">Target Amount</label>
              <div className="relative">
                <span className="absolute left-3 top-1/2 -translate-y-1/2 text-text-muted">
                  {CURRENCIES[formData.currency as CurrencyCode]?.symbol || '$'}
                </span>
                <input
                  type="number"
                  step="0.01"
                  min="0.01"
                  value={formData.targetAmount}
                  onChange={e => updateField('targetAmount', parseFloat(e.target.value) || 0)}
                  className="input pl-8 text-currency-lg font-mono tabular-nums"
                  placeholder="0.00"
                  aria-invalid={errors.targetAmount ? 'true' : 'false'}
                />
              </div>
              {errors.targetAmount && (
                <p className="mt-1.5 text-body-sm text-destructive" role="alert">{errors.targetAmount}</p>
              )}
            </div>
            <div>
              <label className="label">Currency</label>
              <select
                value={formData.currency}
                onChange={e => updateField('currency', e.target.value as CurrencyCode)}
                className="input"
              >
                {currencyOptions}
              </select>
            </div>
          </motion.div>

          <motion.div variants={staggerItem}>
            <label className="label">Target Date</label>
            <input
              type="date"
              value={formData.targetDate}
              onChange={e => updateField('targetDate', e.target.value)}
              className="input"
              min={format(new Date(), 'yyyy-MM-dd')}
              aria-invalid={errors.targetDate ? 'true' : 'false'}
            />
            {errors.targetDate && (
              <p className="mt-1.5 text-body-sm text-destructive" role="alert">{errors.targetDate}</p>
            )}
          </motion.div>

          <motion.div variants={staggerItem}>
            <label className="label flex items-center justify-between">
              <span>Color</span>
              <span className="text-body-sm text-text-muted">Theme color for this goal</span>
            </label>
            <div className="flex gap-2 flex-wrap" role="radiogroup" aria-label="Goal color">
              {colorOptions}
            </div>
          </motion.div>

          <motion.div variants={staggerItem}>
            <label className="label flex items-center justify-between">
              <span>Icon</span>
              <span className="text-body-sm text-text-muted">Visual identifier</span>
            </label>
            <div className="flex gap-2 flex-wrap" role="radiogroup" aria-label="Goal icon">
              {iconOptions}
            </div>
          </motion.div>

          {/* Milestones */}
          <motion.div variants={staggerItem}>
            <div className="flex items-center justify-between mb-4">
              <label className="label mb-0">Milestones (optional)</label>
              <Button variant="ghost" size="sm" type="button" onClick={addMilestone}>
                <Plus className="w-4 h-4" />
                Add Milestone
              </Button>
            </div>

            <AnimatePresence>
              {formData.milestones.length > 0 ? (
                <motion.div
                  variants={staggerContainer}
                  className="space-y-3"
                >
                  {formData.milestones.map((milestone, index) => (
                    <motion.div
                      key={`${milestone.title}-${index}`}
                      variants={staggerItem}
                      className="flex gap-3 p-4 rounded-base bg-surface-elevated/50 border border-border/50"
                    >
                      <button
                        type="button"
                        className="text-text-muted hover:text-text-primary flex-shrink-0 mt-1"
                        onClick={() => removeMilestone(index)}
                        aria-label="Remove milestone"
                      >
                        <Trash2 className="w-5 h-5" />
                      </button>
                      <button
                        type="button"
                        className="text-text-muted hover:text-text-primary flex-shrink-0 mt-1 cursor-grab active:cursor-grabbing"
                        onMouseDown={e => e.preventDefault()}
                        aria-label="Drag to reorder"
                      >
                        <GripVertical className="w-5 h-5" />
                      </button>
                      <div className="flex-1 space-y-3 min-w-0">
                        <Input
                          label="Milestone Title"
                          value={milestone.title}
                          onChange={e => updateMilestone(index, 'title', e.target.value)}
                          placeholder="e.g., First $1,000, Halfway there"
                        />
                        <div className="grid grid-cols-2 gap-3">
                          <div>
                            <label className="label">Target Amount</label>
                            <div className="relative">
                              <span className="absolute left-3 top-1/2 -translate-y-1/2 text-text-muted">
                                {CURRENCIES[formData.currency as CurrencyCode]?.symbol || '$'}
                              </span>
                              <input
                                type="number"
                                step="0.01"
                                min="0.01"
                                value={milestone.targetAmount}
                                onChange={e => updateMilestone(index, 'targetAmount', parseFloat(e.target.value) || 0)}
                                className="input pl-8 text-currency-md font-mono tabular-nums"
                                placeholder="0.00"
                              />
                            </div>
                          </div>
                          <div>
                            <label className="label">Target Date</label>
                            <input
                              type="date"
                              value={milestone.targetDate}
                              onChange={e => updateMilestone(index, 'targetDate', e.target.value)}
                              className="input"
                              min={format(new Date(), 'yyyy-MM-dd')}
                              max={formData.targetDate}
                            />
                          </div>
                        </div>
                      </div>
                    </motion.div>
                  ))}
                </motion.div>
              ) : (
                <p className="text-body-sm text-text-muted text-center py-4">
                  No milestones added. Break your goal into smaller steps!
                </p>
              )}
            </AnimatePresence>
          </motion.div>
        </motion.div>

        <div className="flex justify-end gap-3 pt-4 border-t border-border">
          <Button variant="secondary" type="button" onClick={onClose}>
            Cancel
          </Button>
          <Button type="submit">
            {submitLabel}
          </Button>
        </div>
      </form>
    </Modal>
  );
}

// Simple icon component mapping
function Icon({ name, className }: { name: string; className?: string }) {
  const icons: Record<string, React.ReactNode> = {
    target: <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><circle cx="12" cy="12" r="10"/><circle cx="12" cy="12" r="6"/><circle cx="12" cy="12" r="2"/></svg>,
    home: <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/><polyline points="9 22 9 12 15 12 15 22"/></svg>,
    car: <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M19 17h2c.6 0 1-.4 1-1v-3c0-.9-.7-1.7-1.5-1.9C18.7 10.6 16 10 16 10s-1.3-1.4-2.2-2.3c-.5-.4-1.1-.7-1.8-.7H5c-.6 0-1.1.3-1.4.7L3 11.8 2.2 12.5A2 2 0 0 0 2 14.3v.7c0 .6.4 1 1 1h2"/><circle cx="7" cy="17" r="2"/><circle cx="17" cy="17" r="2"/></svg>,
    plane: <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M22 20a2 2 0 0 0 2-2V8a2 2 0 0 0-2-2h-2.05a2.05 2.05 0 0 0-1.43.6L12 12.72 7.48 8.2A2.05 2.05 0 0 0 6.05 7.57H4a2 2 0 0 0-2 2v10a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2v-1.99Z"/><path d="M16 3.13a2 2 0 0 1 1.3 2.3l-2 5.15"/><path d="M20.07 18a2 2 0 0 0 1.11-1.99 2 2 0 0 0-1.11-1.99"/><path d="M8 16a2 2 0 0 1-1.11 1.99 2 2 0 0 1-1.11-1.99"/></svg>,
    'graduation-cap': <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M21.42 10.922a1.123 1.123 0 0 0 0-1.843l-4.97-3.81a.5.5 0 0 1-.48 0l-4.97 3.81a1.123 1.123 0 0 0 0 1.843l4.97 3.81a.5.5 0 0 0 .48 0z"/><path d="M22 10.922v10.661a1 1 0 0 1-1.423.923l-4.97-3.81a.5.5 0 0 0-.554 0L3.423 22.506A1 1 0 0 1 2 21.584v-10.661l4.97-3.81a.5.5 0 0 1 .554 0z"/><path d="M12 16.5v3.5"/></svg>,
    heart: <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M19 14c1.49-1.46 3-3.21 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.76 0-3 .5-4.5 2-1.5-1.5-2.74-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4.05 3 5.5l7 7Z"/></svg>,
    gift: <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><rect x="3" y="8" width="18" height="12" rx="2"/><path d="M12 8v12"/><path d="M3 14h18"/><path d="M9 4v4"/><path d="M15 4v4"/></svg>,
    briefcase: <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><rect x="2" y="7" width="20" height="14" rx="2"/><path d="M16 21V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v16"/><path d="M4 7h16"/></svg>,
    'shopping-bag': <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M6 2L3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4z"/><line x1="3" y1="6" x2="21" y2="6"/><path d="M16 10a4 4 0 0 1 0 8H8a4 4 0 0 1 0-8h8z"/></svg>,
    'piggy-bank': <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M19 13c0 3.866-3.134 7-7 7h-1v3a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2v-3H5c-3.866 0-7-3.134-7-7a5.997 5.997 0 0 1 11.268-2.676 2 2 0 0 1 3.464 0A5.997 5.997 0 0 1 19 13z"/><circle cx="8" cy="13" r="1"/><path d="M4 15.55V17a5 5 0 0 0 4.48 4.93"/></svg>,
    landmark: <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8c0-1.1.9-2 2-2h3.172a2 2 0 0 1 1.414.586l2.829 2.828A2 2 0 0 0 12.828 11H20a2 2 0 0 1 2 2v2"/><path d="M14 9v6"/><path d="M10 11H8"/><path d="M18 5v4"/><path d="M8 19v-4"/><path d="M6 13H4"/></svg>,
    camera: <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M23 19a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h4l2-3h6l2 3h4a2 2 0 0 1 2 2z"/><circle cx="12" cy="12" r="4"/></svg>,
    'gamepad-2': <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><line x1="6" y1="11" x2="10" y2="11"/><line x1="8" y1="9" x2="8" y2="13"/><line x1="14" y1="11" x2="18" y2="11"/><line x1="16" y1="9" x2="16" y2="13"/><rect x="2" y="6" width="20" height="12" rx="2"/></svg>,
    music: <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M9 18V5l12-2v13"/><circle cx="6" cy="18" r="3"/><circle cx="18" cy="16" r="3"/></svg>,
    'book-open': <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M2 3h6a4 4 0 0 1 4 4v14a3 3 0 0 0-3-3H2z"/><path d="M22 3h-6a4 4 0 0 0-4 4v14a3 3 0 0 1 3-3h7z"/></svg>,
    dumbbell: <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><circle cx="6" cy="6" r="3"/><circle cx="18" cy="18" r="3"/><path d="M9 9h.01"/><path d="M15 15h.01"/><path d="M12 6l-3 3"/><path d="M12 18l-3-3"/><path d="M6 12l3-3"/><path d="M18 12l-3 3"/></svg>,
    anchor: <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><circle cx="12" cy="5" r="3"/><path d="M12 8v14"/><path d="M5 16a2 2 0 0 1-2-2v-1a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2v1a2 2 0 0 1-2 2"/><path d="M8 12h8"/></svg>,
    rocket: <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M4.5 16.5c-1.5 1.26-2 5-2 5s3.74-.5 5-2c1.26-1.5 1.26-4 1.26-4"/><path d="M12 2l1.5 6h6l-4.5 4.5L18 22l-6-3-6 3 1.5-6-4.5-4.5L6 8l6-6z"/></svg>,
    star: <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/></svg>,
    sparkles: <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M12 3v2.25m6.364.386l-1.591 1.591M21 12h-2.25m-.386 6.364l-1.591-1.591M12 18.75V21m0-18.75l-1.591 1.591M3 12H.75m.386-6.364l1.591 1.591"/></svg>,
  };
  return <span className={className}>{icons[name] || null}</span>;
}