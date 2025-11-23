import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useNavigate } from 'react-router-dom';
import { useEffect } from 'react';
import API from '../services/api';
import { Button } from '@/components/ui/button';
import AddTaskModal from '../components/AddTaskModal';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { CheckCircle, Clock, Trash2, Eye, LogOut, AlertCircle, CircleDot, CircleMinus } from 'lucide-react';

type Task = {
  id: string;
  title: string;
  description?: string;
  dueDate?: string;
  priority: string;
  isCompleted: boolean;
};

const fetchTasks = async (): Promise<Task[]> => {
  const res = await API.get('/tasks');
  return res.data;
};

const getPriorityConfig = (priority: string) => {
  switch (priority?.toLowerCase()) {
    case 'high':
      return {
        variant: 'destructive' as const,
        icon: AlertCircle,
        label: 'High Priority'
      };
    case 'medium':
      return {
        variant: 'secondary' as const,
        icon: CircleDot,
        label: 'Medium Priority'
      };
    case 'low':
      return {
        variant: 'outline' as const,
        icon: CircleMinus,
        label: 'Low Priority'
      };
    default:
      return {
        variant: 'secondary' as const,
        icon: CircleDot,
        label: 'Medium Priority'
      };
  }
};

const DashboardPage = () => {
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const token = localStorage.getItem('token');

  useEffect(() => {
    if (!token) navigate('/login');
  }, [token, navigate]);

  const { data: tasks, isLoading, isError } = useQuery({
    queryKey: ['tasks'],
    queryFn: fetchTasks,
  });

  const deleteMutation = useMutation({
    mutationFn: async (id: string) => {
      await API.delete(`/tasks/${id}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['tasks'] });
    },
  });

  const toggleStatusMutation = useMutation({
    mutationFn: async (task: Task) => {
      const updatedTaskDto = {
        id: task.id,
        title: task.title,
        description: task.description,
        dueDate: task.dueDate,
        priority: task.priority ?? 'Medium',
        isCompleted: !task.isCompleted,
      };

      await API.put(`/tasks/${task.id}`, updatedTaskDto);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['tasks'] });
    },
  });

  const handleDelete = (id: string) => {
    deleteMutation.mutate(id);
  };

  const handleToggleStatus = (task: Task) => {
    toggleStatusMutation.mutate(task);
  };

  const handleLogout = () => {
    localStorage.removeItem('token');
    navigate('/login');
  };

  const completedTasks = tasks?.filter(t => t.isCompleted).length || 0;
  const pendingTasks = tasks?.filter(t => !t.isCompleted).length || 0;

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="sticky top-0 z-50 w-full border-b bg-card/95 backdrop-blur supports-[backdrop-filter]:bg-card/60">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex h-16 items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="flex items-center justify-center w-10 h-10 rounded-xl bg-primary/10">
                <CheckCircle className="w-6 h-6 text-primary" />
              </div>
              <div>
                <h1 className="text-xl font-bold">QuickTask</h1>
                <p className="text-xs text-muted-foreground">Task Management</p>
              </div>
            </div>
            <div className="flex items-center gap-3">
              <AddTaskModal />
              <Button variant="ghost" size="icon" onClick={handleLogout} title="Logout">
                <LogOut className="h-5 w-5" />
              </Button>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="container mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          <Card className="border-border/50">
            <CardHeader className="pb-3">
              <CardDescription>Total Tasks</CardDescription>
              <CardTitle className="text-3xl">{tasks?.length || 0}</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-xs text-muted-foreground">All your tasks in one place</p>
            </CardContent>
          </Card>
          <Card className="border-border/50">
            <CardHeader className="pb-3">
              <CardDescription>Completed</CardDescription>
              <CardTitle className="text-3xl text-green-600">{completedTasks}</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-xs text-muted-foreground">Tasks you've finished</p>
            </CardContent>
          </Card>
          <Card className="border-border/50">
            <CardHeader className="pb-3">
              <CardDescription>Pending</CardDescription>
              <CardTitle className="text-3xl text-amber-600">{pendingTasks}</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-xs text-muted-foreground">Tasks awaiting completion</p>
            </CardContent>
          </Card>
        </div>

        {/* Tasks Section */}
        <div className="mb-6">
          <h2 className="text-2xl font-bold mb-2">Your Tasks</h2>
          <p className="text-muted-foreground">Manage and track all your tasks</p>
        </div>

        {isLoading && (
          <div className="flex items-center justify-center py-12">
            <div className="text-center">
              <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto mb-4"></div>
              <p className="text-muted-foreground">Loading tasks...</p>
            </div>
          </div>
        )}

        {isError && (
          <Card className="border-destructive/50 bg-destructive/5">
            <CardContent className="pt-6">
              <p className="text-destructive text-center">Failed to load tasks. Please try again.</p>
            </CardContent>
          </Card>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          {tasks?.map(task => {
            const priorityConfig = getPriorityConfig(task.priority);
            const PriorityIcon = priorityConfig.icon;

            return (
              <Card key={task.id} className="border-border/50 card-hover group">
                <CardHeader className="pb-3">
                  <div className="flex items-start justify-between gap-4">
                    <div className="flex-1 min-w-0">
                      <CardTitle className="text-lg mb-2 line-clamp-1 group-hover:text-primary transition-colors">
                        {task.title}
                      </CardTitle>
                      {task.description && (
                        <CardDescription className="line-clamp-2">
                          {task.description}
                        </CardDescription>
                      )}
                    </div>
                    <Badge variant={priorityConfig.variant} className="shrink-0">
                      <PriorityIcon className="w-3 h-3 mr-1" />
                      {task.priority}
                    </Badge>
                  </div>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="flex items-center gap-2">
                    {task.isCompleted ? (
                      <Badge variant="outline" className="bg-green-50 text-green-700 border-green-200">
                        <CheckCircle className="w-3 h-3 mr-1" />
                        Completed
                      </Badge>
                    ) : (
                      <Badge variant="outline" className="bg-amber-50 text-amber-700 border-amber-200">
                        <Clock className="w-3 h-3 mr-1" />
                        Pending
                      </Badge>
                    )}
                  </div>

                  <div className="flex flex-wrap gap-2">
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => navigate(`/tasks/${task.id}`)}
                    >
                      <Eye className="w-4 h-4 mr-1.5" />
                      View Details
                    </Button>
                    <Button
                      variant={task.isCompleted ? "outline" : "default"}
                      size="sm"
                      onClick={() => handleToggleStatus(task)}
                    >
                      {task.isCompleted ? (
                        <>
                          <Clock className="w-4 h-4 mr-1.5" />
                          Mark Pending
                        </>
                      ) : (
                        <>
                          <CheckCircle className="w-4 h-4 mr-1.5" />
                          Mark Complete
                        </>
                      )}
                    </Button>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => handleDelete(task.id)}
                      className="text-destructive hover:text-destructive hover:bg-destructive/10"
                    >
                      <Trash2 className="w-4 h-4 mr-1.5" />
                      Delete
                    </Button>
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>

        {tasks && tasks.length === 0 && !isLoading && (
          <Card className="border-dashed">
            <CardContent className="flex flex-col items-center justify-center py-12">
              <CheckCircle className="w-16 h-16 text-muted-foreground/50 mb-4" />
              <h3 className="text-lg font-semibold mb-2">No tasks yet</h3>
              <p className="text-muted-foreground text-center mb-6">
                Get started by creating your first task
              </p>
              <AddTaskModal />
            </CardContent>
          </Card>
        )}
      </main>
    </div>
  );
};

export default DashboardPage;