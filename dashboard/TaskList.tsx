import React, { useState, useMemo } from 'react';
import { Pencil } from 'lucide-react';

type Priority = 'High' | 'Medium' | 'Low';

interface Task {
  id: number;
  text: string;
  completed: boolean;
  priority: Priority;
}

const initialTasks: Task[] = [
  { id: 1, text: 'Review patient charts for morning rounds', completed: false, priority: 'High' },
  { id: 2, text: 'Administer 9 AM medications', completed: true, priority: 'High' },
  { id: 3, text: "Follow up with lab on patient Doe's results", completed: false, priority: 'Medium' },
  { id: 4, text: 'Restock medication cart', completed: false, priority: 'Low' },
  { id: 5, text: 'Complete mandatory training module', completed: false, priority: 'Low' },
  { id: 6, text: 'Check on patient in room 302', completed: false, priority: 'Medium' },
];

const priorityConfig: Record<Priority, { color: string }> = {
    High: { color: 'bg-red-500' },
    Medium: { color: 'bg-amber-500' },
    Low: { color: 'bg-emerald-500' },
};

const TaskItem: React.FC<{
  task: Task;
  onToggleComplete: (id: number) => void;
  onPriorityChange: (id: number, priority: Priority) => void;
}> = ({ task, onToggleComplete, onPriorityChange }) => {

  return (
    <div className="flex items-center p-3 bg-background rounded-lg">
      <div className="flex items-center">
        <input
          type="checkbox"
          id={`task-${task.id}`}
          checked={task.completed}
          onChange={() => onToggleComplete(task.id)}
          className="h-5 w-5 rounded bg-gray-700 border-gray-600 text-primary focus:ring-primary focus:ring-offset-background"
          style={{accentColor: 'var(--primary)'}}
        />
      </div>
      <label htmlFor={`task-${task.id}`} className={`ml-3 flex-1 text-sm cursor-pointer ${task.completed ? 'line-through text-muted-foreground' : 'text-foreground'}`}>
        {task.text}
      </label>
      <div className="flex items-center gap-2 text-sm ml-4">
        <span className={`h-2.5 w-2.5 rounded-full ${priorityConfig[task.priority].color}`}></span>
        <span className="w-12">{task.priority}</span>
      </div>
      <div className="ml-4">
        <select
          value={task.priority}
          onChange={(e) => onPriorityChange(task.id, e.target.value as Priority)}
          className="bg-secondary border border-border text-foreground text-sm rounded-md focus:ring-primary focus:border-primary block p-1.5"
        >
          <option>High</option>
          <option>Medium</option>
          <option>Low</option>
        </select>
      </div>
      <button className="ml-4 text-muted-foreground hover:text-foreground">
        <Pencil className="h-4 w-4" />
      </button>
    </div>
  );
};


const TaskList: React.FC = () => {
    const [tasks, setTasks] = useState<Task[]>(initialTasks);
    const [sortBy, setSortBy] = useState<'default'>('default');
    
    const handleToggleComplete = (id: number) => {
        setTasks(tasks.map(task => task.id === id ? { ...task, completed: !task.completed } : task));
    };

    const handlePriorityChange = (id: number, priority: Priority) => {
        setTasks(tasks.map(task => task.id === id ? { ...task, priority } : task));
    };

    const sortedTasks = useMemo(() => {
        const priorityOrder: Record<Priority, number> = { High: 1, Medium: 2, Low: 3 };
        return [...tasks].sort((a, b) => {
            if (a.completed !== b.completed) {
                return a.completed ? 1 : -1;
            }
            if (sortBy === 'default') {
                return priorityOrder[a.priority] - priorityOrder[b.priority];
            }
            return 0;
        });
    }, [tasks, sortBy]);
    

    return (
        <div className="glass-card p-6 rounded-2xl relative">
            <div className="flex justify-between items-center mb-4">
                <h3 className="text-xl font-bold text-foreground">Prioritized Task List</h3>
                <div className="flex items-center gap-2">
                    <label htmlFor="sort" className="text-sm text-muted-foreground">Sort by:</label>
                    <select
                        id="sort"
                        value={sortBy}
                        onChange={(e) => setSortBy(e.target.value as 'default')}
                        className="bg-secondary border border-border text-foreground text-sm rounded-md focus:ring-primary focus:border-primary block p-1.5"
                    >
                        <option value="default">Default</option>
                    </select>
                </div>
            </div>
            <div className="space-y-2">
                {sortedTasks.map(task => (
                    <TaskItem 
                        key={task.id} 
                        task={task} 
                        onToggleComplete={handleToggleComplete} 
                        onPriorityChange={handlePriorityChange}
                    />
                ))}
            </div>
        </div>
    );
};

export default TaskList;