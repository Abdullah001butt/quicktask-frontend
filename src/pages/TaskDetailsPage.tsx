import { useParams, useNavigate } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import API from '../services/api';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { ArrowLeft, Edit, CheckCircle, Clock, Calendar, AlertCircle, CircleDot, CircleMinus } from 'lucide-react';

type Task = {
  id: string;
  title: string;
  description?: string;
  dueDate?: string;
  priority: string;
  isCompleted: boolean;
  createdAt?: string;
  updatedAt?: string;
};

const fetchTaskById = async (id: string): Promise<Task> => {
  const res = await API.get(`/tasks/${id}`);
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

const TaskDetailsPage = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();

  const { data: task, isLoading, isError } = useQuery({
    queryKey: ['task', id],
    queryFn: () => fetchTaskById(id!),
    enabled: !!id,
  });

  if (isLoading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto mb-4"></div>
          <p className="text-muted-foreground">Loading task details...</p>
        </div>
      </div>
    );
  }

  if (isError) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center p-6">
        <Card className="max-w-md w-full border-destructive/50 bg-destructive/5">
          <CardContent className="pt-6 text-center">
            <p className="text-destructive mb-4">Failed to load task details.</p>
            <Button variant="outline" onClick={() => navigate('/')}>
              <ArrowLeft className="w-4 h-4 mr-2" />
              Back to Dashboard
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  const priorityConfig = getPriorityConfig(task?.priority || 'medium');
  const PriorityIcon = priorityConfig.icon;

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="sticky top-0 z-50 w-full border-b bg-card/95 backdrop-blur supports-[backdrop-filter]:bg-card/60">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex h-16 items-center justify-between">
            <Button variant="ghost" onClick={() => navigate('/')}>
              <ArrowLeft className="w-4 h-4 mr-2" />
              Back to Dashboard
            </Button>
            <Button onClick={() => navigate(`/tasks/${task?.id}/edit`)}>
              <Edit className="w-4 h-4 mr-2" />
              Edit Task
            </Button>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="container mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="max-w-3xl mx-auto">
          <Card className="border-border/50 shadow-lg">
            <CardHeader className="space-y-4">
              <div className="flex items-start justify-between gap-4">
                <div className="flex-1">
                  <CardTitle className="text-3xl mb-2">{task?.title}</CardTitle>
                  <CardDescription className="text-base">
                    Task details and information
                  </CardDescription>
                </div>
                <Badge variant={priorityConfig.variant} className="shrink-0">
                  <PriorityIcon className="w-3 h-3 mr-1" />
                  {task?.priority}
                </Badge>
              </div>

              <div className="flex items-center gap-2">
                {task?.isCompleted ? (
                  <Badge variant="outline" className="bg-green-50 text-green-700 border-green-200">
                    <CheckCircle className="w-4 h-4 mr-1.5" />
                    Completed
                  </Badge>
                ) : (
                  <Badge variant="outline" className="bg-amber-50 text-amber-700 border-amber-200">
                    <Clock className="w-4 h-4 mr-1.5" />
                    Pending
                  </Badge>
                )}
              </div>
            </CardHeader>

            <CardContent className="space-y-6">
              {task?.description && (
                <div>
                  <h3 className="text-sm font-semibold text-muted-foreground uppercase tracking-wide mb-2">
                    Description
                  </h3>
                  <p className="text-base leading-relaxed">{task.description}</p>
                </div>
              )}

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {task?.dueDate && (
                  <div className="space-y-2">
                    <h3 className="text-sm font-semibold text-muted-foreground uppercase tracking-wide flex items-center gap-2">
                      <Calendar className="w-4 h-4" />
                      Due Date
                    </h3>
                    <p className="text-base font-medium">
                      {new Date(task.dueDate).toLocaleDateString('en-US', {
                        weekday: 'long',
                        year: 'numeric',
                        month: 'long',
                        day: 'numeric'
                      })}
                    </p>
                  </div>
                )}

                <div className="space-y-2">
                  <h3 className="text-sm font-semibold text-muted-foreground uppercase tracking-wide">
                    Priority Level
                  </h3>
                  <div className="flex items-center gap-2">
                    <PriorityIcon className="w-5 h-5" />
                    <p className="text-base font-medium">{task?.priority}</p>
                  </div>
                </div>
              </div>

              {(task?.createdAt || task?.updatedAt) && (
                <div className="pt-6 border-t space-y-3">
                  <h3 className="text-sm font-semibold text-muted-foreground uppercase tracking-wide">
                    Timeline
                  </h3>
                  {task?.createdAt && (
                    <div className="flex items-center justify-between text-sm">
                      <span className="text-muted-foreground">Created</span>
                      <span className="font-medium">
                        {new Date(task.createdAt).toLocaleString('en-US', {
                          month: 'short',
                          day: 'numeric',
                          year: 'numeric',
                          hour: '2-digit',
                          minute: '2-digit'
                        })}
                      </span>
                    </div>
                  )}
                  {task?.updatedAt && (
                    <div className="flex items-center justify-between text-sm">
                      <span className="text-muted-foreground">Last Updated</span>
                      <span className="font-medium">
                        {new Date(task.updatedAt).toLocaleString('en-US', {
                          month: 'short',
                          day: 'numeric',
                          year: 'numeric',
                          hour: '2-digit',
                          minute: '2-digit'
                        })}
                      </span>
                    </div>
                  )}
                </div>
              )}

              <div className="flex gap-3 pt-4">
                <Button variant="outline" onClick={() => navigate('/')} className="flex-1">
                  <ArrowLeft className="w-4 h-4 mr-2" />
                  Back
                </Button>
                <Button onClick={() => navigate(`/tasks/${task?.id}/edit`)} className="flex-1">
                  <Edit className="w-4 h-4 mr-2" />
                  Edit Task
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>
      </main>
    </div>
  );
};

export default TaskDetailsPage;