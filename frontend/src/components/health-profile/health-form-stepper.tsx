'use client';

import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ChevronRight, ChevronLeft, User, Heart, Activity, Apple, Check } from 'lucide-react';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';

interface FormData {
  name: string;
  age: string;
  gender: string;
  height: string;
  weight: string;
  activityLevel: string;
  sleepHours: string;
  dietType: string;
  healthGoals: string[];
}

interface HealthFormStepperProps {
  onComplete: (data: FormData) => void;
}

// Translate step titles to Vietnamese
const steps = [
  { id: 1, title: 'Thông tin cá nhân', icon: User },
  { id: 2, title: 'Chỉ số cơ thể', icon: Heart },
  { id: 3, title: 'Lối sống', icon: Activity },
  { id: 4, title: 'Mục tiêu', icon: Apple },
];

// Translate activity levels and descriptions to Vietnamese
const activityLevels = [
  { value: 'sedentary', label: 'Ít vận động', desc: 'Hầu như không tập thể dục' },
  { value: 'light', label: 'Vận động nhẹ', desc: 'Tập thể dục từ 1 - 3 ngày/tuần' },
  { value: 'moderate', label: 'Vận động vừa phải', desc: 'Tập thể dục từ 3 - 5 ngày/tuần' },
  { value: 'very', label: 'Vận động nhiều', desc: 'Tập thể dục thể thao hàng ngày từ 6 - 7 ngày/tuần' },
];

// Translate diet types to Vietnamese
const dietTypes = [
  { value: 'omnivore', label: 'Ăn thông thường (Ăn tạp)' },
  { value: 'vegetarian', label: 'Ăn chay' },
  { value: 'vegan', label: 'Ăn thuần chay' },
  { value: 'keto', label: 'Chế độ Keto' },
  { value: 'paleo', label: 'Chế độ Paleo' },
];

// Health goal options
const healthGoalOptions = [
  'Lose Weight',
  'Build Muscle',
  'Improve Energy',
  'Better Sleep',
  'Reduce Stress',
  'Heart Health',
];

export function HealthFormStepper({ onComplete }: HealthFormStepperProps) {
  const [currentStep, setCurrentStep] = useState(1);
  const [formData, setFormData] = useState<FormData>({
    name: '',
    age: '',
    gender: '',
    height: '',
    weight: '',
    activityLevel: '',
    sleepHours: '',
    dietType: '',
    healthGoals: [],
  });

  const progress = ((currentStep - 1) / (steps.length - 1)) * 100;

  const updateField = (field: keyof FormData, value: string | string[]) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
  };

  const toggleGoal = (goal: string) => {
    setFormData((prev) => ({
      ...prev,
      healthGoals: prev.healthGoals.includes(goal)
        ? prev.healthGoals.filter((g) => g !== goal)
        : [...prev.healthGoals, goal],
    }));
  };

  const nextStep = () => {
    if (currentStep < steps.length) {
      setCurrentStep((prev) => prev + 1);
    } else {
      onComplete(formData);
    }
  };

  const prevStep = () => {
    if (currentStep > 1) {
      setCurrentStep((prev) => prev - 1);
    }
  };

  const slideVariants = {
    enter: (direction: number) => ({
      x: direction > 0 ? 100 : -100,
      opacity: 0,
    }),
    center: {
      x: 0,
      opacity: 1,
    },
    exit: (direction: number) => ({
      x: direction < 0 ? 100 : -100,
      opacity: 0,
    }),
  };

  return (
    <div className="bg-white rounded-2xl p-8 shadow-soft border border-slate-200/50">
      {/* Progress Indicator */}
      <div className="relative mb-10">
        {/* Progress bar background */}
        <div className="absolute top-6 left-0 right-0 h-1 bg-gray-200 mx-10" />

        {/* Animated progress bar fill */}
        <motion.div
          className="absolute top-6 left-0 h-1 bg-gradient-to-r from-primary via-primary to-teal-500 mx-10 origin-left"
          initial={{ scaleX: 0 }}
          animate={{ scaleX: progress / 100 }}
          transition={{ type: 'spring', stiffness: 100, damping: 20 }}
          style={{ transformOrigin: 'left' }}
        />

        {/* Glow effect */}
        <motion.div
          className="absolute top-5 h-3 bg-primary/30 blur-md mx-10 rounded-full"
          initial={{ width: 0 }}
          animate={{ width: `${progress}%` }}
          transition={{ type: 'spring', stiffness: 100, damping: 20 }}
        />

        {/* Steps */}
        <div className="relative flex justify-between">
          {steps.map((step, index) => {
            const stepNumber = index + 1;
            const isCompleted = currentStep > stepNumber;
            const isCurrent = currentStep === stepNumber;
            const Icon = step.icon;

            return (
              <div key={step.id} className="flex flex-col items-center">
                <motion.div
                  className={`
                    relative w-12 h-12 rounded-full flex items-center justify-center z-10
                    ${isCompleted ? 'bg-primary' : isCurrent ? 'bg-primary' : 'bg-gray-200'}
                  `}
                  animate={{
                    scale: isCurrent ? 1.1 : 1,
                    boxShadow: isCurrent
                      ? '0 0 20px rgba(5, 150, 105, 0.5)'
                      : '0 0 0px rgba(0, 0, 0, 0)',
                  }}
                  transition={{ type: 'spring', stiffness: 300, damping: 20 }}
                >
                  <motion.div
                    key={isCompleted ? 'check' : 'icon'}
                    initial={{ scale: 0, rotate: -180 }}
                    animate={{ scale: 1, rotate: 0 }}
                    transition={{ type: 'spring', stiffness: 300, damping: 20 }}
                  >
                    {isCompleted ? (
                      <Check className="w-6 h-6 text-white" strokeWidth={3} />
                    ) : (
                      <Icon className={`w-5 h-5 ${isCurrent ? 'text-white' : 'text-gray-500'}`} />
                    )}
                  </motion.div>

                  {isCurrent && (
                    <motion.div
                      className="absolute inset-0 rounded-full border-2 border-primary"
                      animate={{
                        scale: [1, 1.4, 1.4],
                        opacity: [0.8, 0, 0],
                      }}
                      transition={{ duration: 2, repeat: Infinity, ease: 'easeOut' }}
                    />
                  )}
                </motion.div>

                <motion.span
                  className={`mt-3 text-sm font-medium ${
                    isCurrent ? 'text-primary' : isCompleted ? 'text-gray-700' : 'text-gray-400'
                  }`}
                >
                  {step.title}
                </motion.span>
              </div>
            );
          })}
        </div>
      </div>

      {/* Form Content */}
      <div className="min-h-[320px] relative overflow-hidden">
        <AnimatePresence mode="wait" custom={currentStep}>
          <motion.div
            key={currentStep}
            custom={currentStep}
            variants={slideVariants}
            initial="enter"
            animate="center"
            exit="exit"
            transition={{ type: 'spring', stiffness: 300, damping: 30 }}
            className="space-y-6"
          >
            {currentStep === 1 && (
              <>
                <h3 className="text-xl font-bold text-gray-900 mb-6">Giới thiệu về bản thân bạn</h3>
                <Input
                  label="Họ và Tên"
                  placeholder="Nhập họ và tên của bạn"
                  value={formData.name}
                  onChange={(e) => updateField('name', e.target.value)}
                />
                <Input
                  label="Tuổi"
                  type="number"
                  placeholder="Nhập tuổi của bạn"
                  value={formData.age}
                  onChange={(e) => updateField('age', e.target.value)}
                />
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-3">Giới tính</label>
                  <div className="flex gap-3">
                    {['Male', 'Female', 'Other'].map((gender) => (
                      <motion.button
                        key={gender}
                        type="button"
                        whileHover={{ scale: 1.02 }}
                        whileTap={{ scale: 0.98 }}
                        onClick={() => updateField('gender', gender.toLowerCase())}
                        className={`flex-1 py-3 px-4 rounded-xl font-medium transition-all ${
                          formData.gender === gender.toLowerCase()
                            ? 'bg-primary text-white shadow-lg'
                            : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                        }`}
                      >
                        {gender === 'Male' ? 'Nam' : gender === 'Female' ? 'Nữ' : 'Khác'}
                      </motion.button>
                    ))}
                  </div>
                </div>
              </>
            )}

            {currentStep === 2 && (
              <>
                <h3 className="text-xl font-bold text-gray-900 mb-6">Chỉ số cơ thể</h3>
                <div className="grid grid-cols-2 gap-4">
                  <Input
                    label="Chiều cao (cm)"
                    type="number"
                    placeholder="170"
                    value={formData.height}
                    onChange={(e) => updateField('height', e.target.value)}
                  />
                  <Input
                    label="Cân nặng (kg)"
                    type="number"
                    placeholder="70"
                    value={formData.weight}
                    onChange={(e) => updateField('weight', e.target.value)}
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-3">
                    Mức độ hoạt động thể chất
                  </label>
                  <div className="space-y-2">
                    {activityLevels.map((level, index) => (
                      <motion.button
                        key={level.value}
                        type="button"
                        initial={{ opacity: 0, x: -20 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ delay: index * 0.1 }}
                        whileHover={{ scale: 1.01 }}
                        whileTap={{ scale: 0.99 }}
                        onClick={() => updateField('activityLevel', level.value)}
                        className={`w-full p-4 rounded-xl text-left transition-all flex items-center justify-between ${
                          formData.activityLevel === level.value
                            ? 'bg-primary/10 border-2 border-primary'
                            : 'bg-gray-50 border-2 border-transparent hover:bg-gray-100'
                        }`}
                      >
                        <div>
                          <p className="font-medium text-gray-900">{level.label}</p>
                          <p className="text-sm text-gray-500">{level.desc}</p>
                        </div>
                        {formData.activityLevel === level.value && (
                          <motion.div
                            initial={{ scale: 0 }}
                            animate={{ scale: 1 }}
                            className="w-6 h-6 rounded-full bg-primary flex items-center justify-center"
                          >
                            <Check className="w-4 h-4 text-white" />
                          </motion.div>
                        )}
                      </motion.button>
                    ))}
                  </div>
                </div>
              </>
            )}

            {currentStep === 3 && (
              <>
                <h3 className="text-xl font-bold text-gray-900 mb-6">Lối sống của bạn</h3>
                <Input
                  label="Thời gian ngủ trung bình (giờ/đêm)"
                  type="number"
                  placeholder="8"
                  value={formData.sleepHours}
                  onChange={(e) => updateField('sleepHours', e.target.value)}
                />
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-3">Chế độ ăn uống</label>
                  <div className="flex flex-wrap gap-2">
                    {dietTypes.map((diet, index) => (
                      <motion.button
                        key={diet.value}
                        type="button"
                        initial={{ opacity: 0, scale: 0.8 }}
                        animate={{ opacity: 1, scale: 1 }}
                        transition={{ delay: index * 0.05 }}
                        whileHover={{ scale: 1.05 }}
                        whileTap={{ scale: 0.95 }}
                        onClick={() => updateField('dietType', diet.value)}
                        className={`px-5 py-2.5 rounded-full font-medium transition-all ${
                          formData.dietType === diet.value
                            ? 'bg-primary text-white shadow-lg'
                            : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                        }`}
                      >
                        {diet.label}
                      </motion.button>
                    ))}
                  </div>
                </div>
              </>
            )}

            {currentStep === 4 && (
              <>
                <h3 className="text-xl font-bold text-gray-900 mb-6">Mục tiêu sức khỏe</h3>
                <p className="text-gray-500 mb-4">Chọn tất cả các mục tiêu phù hợp với bạn</p>
                <div className="grid grid-cols-2 gap-3">
                  {healthGoalOptions.map((goal, index) => (
                    <motion.button
                      key={goal}
                      type="button"
                      initial={{ opacity: 0, y: 20 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: index * 0.05 }}
                      whileHover={{ scale: 1.02 }}
                      whileTap={{ scale: 0.98 }}
                      onClick={() => toggleGoal(goal)}
                      className={`p-4 rounded-xl font-medium transition-all text-left ${
                        formData.healthGoals.includes(goal)
                          ? 'bg-primary/10 border-2 border-primary text-primary'
                          : 'bg-gray-50 border-2 border-transparent text-gray-700 hover:bg-gray-100'
                      }`}
                    >
                      <div className="flex items-center gap-3">
                        <motion.div
                          className={`w-5 h-5 rounded-md flex items-center justify-center ${
                            formData.healthGoals.includes(goal) ? 'bg-primary' : 'bg-gray-300'
                          }`}
                          animate={{
                            scale: formData.healthGoals.includes(goal) ? [1, 1.2, 1] : 1,
                          }}
                        >
                          {formData.healthGoals.includes(goal) && (
                            <Check className="w-3 h-3 text-white" />
                          )}
                        </motion.div>
                        {goal === 'Lose Weight' ? 'Giảm cân' :
                         goal === 'Build Muscle' ? 'Tăng cơ' :
                         goal === 'Improve Energy' ? 'Tăng cường năng lượng' :
                         goal === 'Better Sleep' ? 'Cải thiện giấc ngủ' :
                         goal === 'Reduce Stress' ? 'Giảm căng thẳng' :
                         goal === 'Heart Health' ? 'Sức khỏe tim mạch' : goal}
                      </div>
                    </motion.button>
                  ))}
                </div>
              </>
            )}
          </motion.div>
        </AnimatePresence>
      </div>

      {/* Navigation Buttons */}
      <div className="flex justify-between mt-8">
        <motion.div whileHover={{ x: -3 }} whileTap={{ scale: 0.95 }}>
          <Button
            variant="outline"
            onClick={prevStep}
            disabled={currentStep === 1}
            className="flex items-center gap-2"
          >
            <ChevronLeft className="w-4 h-4" />
            Quay lại
          </Button>
        </motion.div>

        <motion.div whileHover={{ x: 3 }} whileTap={{ scale: 0.95 }}>
          <Button onClick={nextStep} className="flex items-center gap-2">
            {currentStep === steps.length ? 'Hoàn tất' : 'Tiếp theo'}
            <ChevronRight className="w-4 h-4" />
          </Button>
        </motion.div>
      </div>
    </div>
  );
}
