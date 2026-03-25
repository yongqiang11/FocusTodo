import React, { useEffect, useRef, useCallback } from 'react';
import { Play, Pause, RotateCcw, Coffee } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { useTimerStore, useTaskStore, useSettingsStore } from '@/store';
import { cn } from '@/lib/utils';

interface TimerProps {
  showFullCard?: boolean;
}

export const Timer: React.FC<TimerProps> = ({ showFullCard = false }) => {
  const intervalRef = useRef<number | null>(null);

  const {
    timerState,
    timeRemaining,
    selectedTaskId,
    sessionsCompleted,
    settings,
    setTimerState,
    setTimeRemaining,
    incrementSessions,
    addSession,
    resetTimer,
  } = useTimerStore();

  const tasks = useTaskStore((state) => state.tasks);
  const incrementPomodoro = useTaskStore((state) => state.incrementPomodoro);
  const { soundEnabled, notificationEnabled } = useSettingsStore();

  const selectedTask = tasks.find((t) => t.id === selectedTaskId);

  const playSound = useCallback(() => {
    if (!soundEnabled) return;

    try {
      const audioContext = new (window.AudioContext || (window as any).webkitAudioContext)();
      const oscillator = audioContext.createOscillator();
      const gainNode = audioContext.createGain();

      oscillator.connect(gainNode);
      gainNode.connect(audioContext.destination);

      oscillator.frequency.value = 800;
      oscillator.type = 'sine';

      gainNode.gain.setValueAtTime(0.5, audioContext.currentTime);
      gainNode.gain.exponentialRampToValueAtTime(0.01, audioContext.currentTime + 0.5);

      oscillator.start(audioContext.currentTime);
      oscillator.stop(audioContext.currentTime + 0.5);
    } catch (e) {
      console.error('Failed to play sound:', e);
    }
  }, [soundEnabled]);

  const showNotification = useCallback((title: string, body: string) => {
    if (!notificationEnabled || !('Notification' in window)) return;

    if (Notification.permission === 'granted') {
      new Notification(title, { body, icon: '/tomato.svg' });
    } else if (Notification.permission !== 'denied') {
      Notification.requestPermission().then((permission) => {
        if (permission === 'granted') {
          new Notification(title, { body, icon: '/tomato.svg' });
        }
      });
    }
  }, [notificationEnabled]);

  const handleTimerComplete = useCallback(async () => {
    playSound();

    if (timerState === 'working') {
      if (selectedTaskId) {
        await incrementPomodoro(selectedTaskId, settings.workDuration);
      }

      await addSession({
        taskId: selectedTaskId || undefined,
        startTime: new Date(Date.now() - settings.workDuration * 60 * 1000),
        duration: settings.workDuration * 60,
        completed: true,
        sessionType: 'work',
      });

      incrementSessions();

      const isLongBreak = (sessionsCompleted + 1) % settings.longBreakInterval === 0;
      const breakDuration = isLongBreak ? settings.longBreakDuration : settings.shortBreakDuration;

      showNotification('番茄完成！', isLongBreak ? '休息15分钟吧' : '休息5分钟吧');

      setTimerState(isLongBreak ? 'long_break' : 'short_break');
      setTimeRemaining(breakDuration * 60);
    } else {
      await addSession({
        startTime: new Date(Date.now() - (timerState === 'long_break' ? settings.longBreakDuration : settings.shortBreakDuration) * 60 * 1000),
        duration: (timerState === 'long_break' ? settings.longBreakDuration : settings.shortBreakDuration) * 60,
        completed: true,
        sessionType: timerState === 'long_break' ? 'long_break' : 'short_break',
      });

      showNotification('休息结束！', '准备开始新的番茄钟');

      setTimerState('idle');
      setTimeRemaining(settings.workDuration * 60);
    }
  }, [timerState, selectedTaskId, sessionsCompleted, settings, playSound, showNotification, addSession, incrementPomodoro, incrementSessions, setTimerState, setTimeRemaining]);

  useEffect(() => {
    if (timerState === 'working' || timerState === 'short_break' || timerState === 'long_break') {
      intervalRef.current = window.setInterval(() => {
        setTimeRemaining(timeRemaining - 1);
      }, 1000);
    } else {
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
        intervalRef.current = null;
      }
    }

    return () => {
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
      }
    };
  }, [timerState, timeRemaining, setTimeRemaining]);

  useEffect(() => {
    if (timeRemaining <= 0 && timerState !== 'idle' && timerState !== 'paused') {
      handleTimerComplete();
    }
  }, [timeRemaining, timerState, handleTimerComplete]);

  const handleStart = () => {
    if (timerState === 'idle' || timerState === 'paused') {
      setTimerState('working');
    }
  };

  const handlePause = () => {
    setTimerState('paused');
  };

  const handleReset = () => {
    resetTimer();
  };

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  const progress = () => {
    const totalSeconds =
      timerState === 'short_break'
        ? settings.shortBreakDuration * 60
        : timerState === 'long_break'
        ? settings.longBreakDuration * 60
        : settings.workDuration * 60;
    return ((totalSeconds - timeRemaining) / totalSeconds) * 100;
  };

  const getTimerLabel = () => {
    switch (timerState) {
      case 'working':
        return '专注中';
      case 'short_break':
        return '短休息';
      case 'long_break':
        return '长休息';
      case 'paused':
        return '已暂停';
      default:
        return '准备开始';
    }
  };

  const getTimerColor = () => {
    if (timerState === 'short_break' || timerState === 'long_break') {
      return '#22c55e';
    }
    return '#ef4444';
  };

  const size = showFullCard ? 256 : 192;
  const strokeWidth = 8;
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;

  return (
    <Card className={cn(
      "w-full mx-auto border-0 shadow-lg bg-white",
      showFullCard ? "max-w-md" : "max-w-sm"
    )}>
      <CardContent className={cn(showFullCard ? "p-8" : "p-6")}>
        <div className="text-center mb-4">
          <span className={cn(
            "text-sm font-medium px-3 py-1 rounded-full",
            timerState === 'working' ? "bg-red-50 text-red-600" :
            timerState === 'short_break' || timerState === 'long_break' ? "bg-green-50 text-green-600" :
            timerState === 'paused' ? "bg-amber-50 text-amber-600" :
            "bg-gray-100 text-gray-600"
          )}>
            {getTimerLabel()}
          </span>
          {selectedTask && timerState !== 'short_break' && timerState !== 'long_break' && (
            <p className="text-sm font-medium truncate mt-3 text-gray-700">{selectedTask.title}</p>
          )}
        </div>

        <div className="relative mx-auto mb-6" style={{ width: size, height: size }}>
          <svg className="w-full h-full transform -rotate-90">
            <circle
              cx={size / 2}
              cy={size / 2}
              r={radius}
              fill="none"
              stroke="#f3f4f6"
              strokeWidth={strokeWidth}
            />
            <circle
              cx={size / 2}
              cy={size / 2}
              r={radius}
              fill="none"
              stroke={getTimerColor()}
              strokeWidth={strokeWidth}
              strokeDasharray={circumference}
              strokeDashoffset={circumference - (circumference * progress()) / 100}
              className="transition-all duration-1000"
              strokeLinecap="round"
            />
          </svg>
          <div className="absolute inset-0 flex flex-col items-center justify-center">
            <span className={cn("font-bold text-gray-800", showFullCard ? "text-5xl" : "text-4xl")}>
              {formatTime(timeRemaining)}
            </span>
            <span className="text-sm text-gray-400 mt-1">
              🍅 {sessionsCompleted} 个番茄
            </span>
          </div>
        </div>

        <div className="flex items-center justify-center gap-4">
          {timerState === 'idle' || timerState === 'paused' ? (
            <Button
              size="lg"
              onClick={handleStart}
              className="w-28 bg-red-500 hover:bg-red-600 text-white"
            >
              <Play className="h-5 w-5 mr-2" />
              开始
            </Button>
          ) : (
            <Button size="lg" onClick={handlePause} className="w-28 bg-amber-500 hover:bg-amber-600 text-white">
              <Pause className="h-5 w-5 mr-2" />
              暂停
            </Button>
          )}

          <Button size="lg" variant="outline" onClick={handleReset} className="border-gray-200 hover:bg-gray-50">
            <RotateCcw className="h-5 w-5 text-gray-600" />
          </Button>
        </div>

        {(timerState === 'short_break' || timerState === 'long_break') && (
          <div className="mt-4 text-center text-sm text-green-600 flex items-center justify-center gap-2">
            <Coffee className="h-4 w-4" />
            {timerState === 'long_break' ? '长休息时间到！' : '休息一下吧！'}
          </div>
        )}
      </CardContent>
    </Card>
  );
};