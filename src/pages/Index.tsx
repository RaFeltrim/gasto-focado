import React, { useState, useMemo } from 'react';
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useToast } from "@/hooks/use-toast";
import { 
  Wallet, 
  TrendingUp, 
  TrendingDown, 
  Plus, 
  Trash2,
  Target,
  AlertTriangle,
  CheckCircle,
  XCircle,
  DollarSign
} from 'lucide-react';

// Tipos de dados
interface Transaction {
  id: string;
  description: string;
  value: number;
  type: 'income' | 'expense';
  category: string;
  subcategory?: string;
  date: string;
}

interface Category {
  id: string;
  name: string;
  subcategories?: string[];
}

interface Goal {
  id: string;
  category: string;
  limit: number;
  current: number;
  status: 'ok' | 'warning' | 'critical';
}

// Dados mock
const mockCategories: Category[] = [
  { id: '1', name: 'Alimentação', subcategories: ['Supermercado', 'Restaurantes', 'Delivery'] },
  { id: '2', name: 'Transporte', subcategories: ['Combustível', 'Transporte Público', 'Uber/Taxi'] },
  { id: '3', name: 'Moradia', subcategories: ['Aluguel', 'Condomínio', 'Energia', 'Água'] },
  { id: '4', name: 'Lazer', subcategories: ['Cinema', 'Viagens', 'Hobbies'] },
  { id: '5', name: 'Salário', subcategories: ['Salário Principal', 'Freelances', 'Bonificações'] },
  { id: '6', name: 'Investimentos', subcategories: ['Dividendos', 'Vendas', 'Lucros'] },
];

const mockTransactions: Transaction[] = [
  {
    id: '1',
    description: 'Salário Janeiro',
    value: 5000,
    type: 'income',
    category: 'Salário',
    subcategory: 'Salário Principal',
    date: '2024-01-01'
  },
  {
    id: '2',
    description: 'Supermercado Extra',
    value: -320.50,
    type: 'expense',
    category: 'Alimentação',
    subcategory: 'Supermercado',
    date: '2024-01-02'
  },
  {
    id: '3',
    description: 'Combustível',
    value: -180.00,
    type: 'expense',
    category: 'Transporte',
    subcategory: 'Combustível',
    date: '2024-01-03'
  },
  {
    id: '4',
    description: 'Freelance',
    value: 1200,
    type: 'income',
    category: 'Salário',
    subcategory: 'Freelances',
    date: '2024-01-04'
  },
  {
    id: '5',
    description: 'Aluguel',
    value: -1500,
    type: 'expense',
    category: 'Moradia',
    subcategory: 'Aluguel',
    date: '2024-01-05'
  }
];

const mockGoals: Goal[] = [
  { id: '1', category: 'Alimentação', limit: 800, current: 320.50, status: 'ok' },
  { id: '2', category: 'Transporte', limit: 400, current: 380, status: 'warning' },
  { id: '3', category: 'Moradia', limit: 1600, current: 1500, status: 'ok' },
  { id: '4', category: 'Lazer', limit: 300, current: 280, status: 'critical' },
];

const Index = () => {
  const [transactions, setTransactions] = useState<Transaction[]>(mockTransactions);
  const [goals, setGoals] = useState<Goal[]>(mockGoals);
  const [formData, setFormData] = useState({
    description: '',
    value: '',
    type: 'expense' as 'income' | 'expense',
    category: '',
    subcategory: ''
  });
  const { toast } = useToast();

  // Cálculos das métricas
  const metrics = useMemo(() => {
    const income = transactions
      .filter(t => t.type === 'income')
      .reduce((sum, t) => sum + t.value, 0);
    
    const expenses = transactions
      .filter(t => t.type === 'expense')
      .reduce((sum, t) => sum + Math.abs(t.value), 0);
    
    const balance = income - expenses;

    return { income, expenses, balance };
  }, [transactions]);

  // Função para adicionar transação
  const handleAddTransaction = () => {
    if (!formData.description || !formData.value || !formData.category) {
      toast({
        title: "Erro",
        description: "Preencha todos os campos obrigatórios",
        variant: "destructive"
      });
      return;
    }

    const value = parseFloat(formData.value);
    if (value <= 0) {
      toast({
        title: "Erro",
        description: "O valor deve ser maior que zero",
        variant: "destructive"
      });
      return;
    }

    const newTransaction: Transaction = {
      id: Date.now().toString(),
      description: formData.description,
      value: formData.type === 'expense' ? -value : value,
      type: formData.type,
      category: formData.category,
      subcategory: formData.subcategory,
      date: new Date().toISOString().split('T')[0]
    };

    setTransactions(prev => [newTransaction, ...prev]);
    setFormData({
      description: '',
      value: '',
      type: 'expense',
      category: '',
      subcategory: ''
    });

    toast({
      title: "Sucesso",
      description: "Transação adicionada com sucesso!",
    });
  };

  // Função para remover transação
  const handleRemoveTransaction = (id: string) => {
    setTransactions(prev => prev.filter(t => t.id !== id));
    toast({
      title: "Transação removida",
      description: "A transação foi removida com sucesso.",
    });
  };

  // Função para obter subcategorias da categoria selecionada
  const getSubcategories = (categoryName: string) => {
    const category = mockCategories.find(c => c.name === categoryName);
    return category?.subcategories || [];
  };

  // Função para obter status da meta
  const getGoalStatusIcon = (status: string) => {
    switch (status) {
      case 'ok': return <CheckCircle className="h-4 w-4 text-success" />;
      case 'warning': return <AlertTriangle className="h-4 w-4 text-warning" />;
      case 'critical': return <XCircle className="h-4 w-4 text-danger" />;
      default: return null;
    }
  };

  return (
    <div className="min-h-screen bg-background p-4 lg:p-8">
      <div className="max-w-7xl mx-auto space-y-8">
        
        {/* Header */}
        <header className="text-center space-y-2">
          <h1 className="text-4xl font-bold text-foreground">Controle de Gastos</h1>
          <p className="text-muted-foreground">Gerencie suas finanças de forma inteligente</p>
        </header>

        {/* Dashboard de Métricas */}
        <section className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <Card className="p-6 bg-gradient-card shadow-elevated border-border">
            <div className="flex items-center space-x-4">
              <div className="p-3 bg-gradient-primary rounded-full">
                <Wallet className="h-6 w-6 text-primary-foreground" />
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Saldo Atual</p>
                <p className={`text-2xl font-bold ${metrics.balance >= 0 ? 'text-success' : 'text-danger'}`}>
                  {new Intl.NumberFormat('pt-BR', { 
                    style: 'currency', 
                    currency: 'BRL' 
                  }).format(metrics.balance)}
                </p>
              </div>
            </div>
          </Card>

          <Card className="p-6 bg-gradient-card shadow-elevated border-border">
            <div className="flex items-center space-x-4">
              <div className="p-3 bg-gradient-success rounded-full">
                <TrendingUp className="h-6 w-6 text-success-foreground" />
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Total de Receitas</p>
                <p className="text-2xl font-bold text-success">
                  {new Intl.NumberFormat('pt-BR', { 
                    style: 'currency', 
                    currency: 'BRL' 
                  }).format(metrics.income)}
                </p>
              </div>
            </div>
          </Card>

          <Card className="p-6 bg-gradient-card shadow-elevated border-border">
            <div className="flex items-center space-x-4">
              <div className="p-3 bg-gradient-danger rounded-full">
                <TrendingDown className="h-6 w-6 text-danger-foreground" />
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Total de Despesas</p>
                <p className="text-2xl font-bold text-danger">
                  {new Intl.NumberFormat('pt-BR', { 
                    style: 'currency', 
                    currency: 'BRL' 
                  }).format(metrics.expenses)}
                </p>
              </div>
            </div>
          </Card>
        </section>

        {/* Layout Principal */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          
          {/* Coluna da Esquerda */}
          <div className="space-y-8">
            
            {/* Formulário de Transação */}
            <Card className="p-6 bg-gradient-card shadow-card border-border">
              <div className="flex items-center space-x-2 mb-6">
                <Plus className="h-5 w-5 text-primary" />
                <h2 className="text-xl font-semibold text-foreground">Nova Transação</h2>
              </div>
              
              <div className="space-y-4">
                <div>
                  <Label htmlFor="description" className="text-foreground">Descrição</Label>
                  <Input
                    id="description"
                    value={formData.description}
                    onChange={(e) => setFormData(prev => ({ ...prev, description: e.target.value }))}
                    placeholder="Ex: Compra no supermercado"
                    className="mt-1 bg-background border-border text-foreground"
                  />
                </div>

                <div>
                  <Label htmlFor="value" className="text-foreground">Valor</Label>
                  <Input
                    id="value"
                    type="number"
                    value={formData.value}
                    onChange={(e) => setFormData(prev => ({ ...prev, value: e.target.value }))}
                    placeholder="0,00"
                    className="mt-1 bg-background border-border text-foreground"
                  />
                </div>

                <div>
                  <Label htmlFor="type" className="text-foreground">Tipo</Label>
                  <Select value={formData.type} onValueChange={(value: 'income' | 'expense') => 
                    setFormData(prev => ({ ...prev, type: value }))}>
                    <SelectTrigger className="mt-1 bg-background border-border text-foreground">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent className="bg-popover border-border">
                      <SelectItem value="expense" className="text-foreground">Despesa</SelectItem>
                      <SelectItem value="income" className="text-foreground">Receita</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div>
                  <Label htmlFor="category" className="text-foreground">Categoria</Label>
                  <Select value={formData.category} onValueChange={(value) => 
                    setFormData(prev => ({ ...prev, category: value, subcategory: '' }))}>
                    <SelectTrigger className="mt-1 bg-background border-border text-foreground">
                      <SelectValue placeholder="Selecione uma categoria" />
                    </SelectTrigger>
                    <SelectContent className="bg-popover border-border">
                      {mockCategories.map(category => (
                        <SelectItem key={category.id} value={category.name} className="text-foreground">
                          {category.name}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                {formData.category && getSubcategories(formData.category).length > 0 && (
                  <div>
                    <Label htmlFor="subcategory" className="text-foreground">Subcategoria</Label>
                    <Select value={formData.subcategory} onValueChange={(value) => 
                      setFormData(prev => ({ ...prev, subcategory: value }))}>
                      <SelectTrigger className="mt-1 bg-background border-border text-foreground">
                        <SelectValue placeholder="Selecione uma subcategoria" />
                      </SelectTrigger>
                      <SelectContent className="bg-popover border-border">
                        {getSubcategories(formData.category).map(subcategory => (
                          <SelectItem key={subcategory} value={subcategory} className="text-foreground">
                            {subcategory}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                )}

                <Button 
                  onClick={handleAddTransaction} 
                  className="w-full bg-gradient-primary hover:opacity-90 transition-opacity text-primary-foreground"
                >
                  <Plus className="h-4 w-4 mr-2" />
                  Adicionar Transação
                </Button>
              </div>
            </Card>

            {/* Metas de Gastos */}
            <Card className="p-6 bg-gradient-card shadow-card border-border">
              <div className="flex items-center space-x-2 mb-6">
                <Target className="h-5 w-5 text-primary" />
                <h2 className="text-xl font-semibold text-foreground">Metas de Gastos</h2>
              </div>
              
              <div className="space-y-4">
                {goals.map(goal => (
                  <div key={goal.id} className="flex items-center justify-between p-4 bg-background rounded-lg border border-border">
                    <div className="flex items-center space-x-3">
                      {getGoalStatusIcon(goal.status)}
                      <div>
                        <p className="font-medium text-foreground">{goal.category}</p>
                        <p className="text-sm text-muted-foreground">
                          {new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(goal.current)} / {' '}
                          {new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(goal.limit)}
                        </p>
                      </div>
                    </div>
                    <div className="text-right">
                      <p className="text-sm font-medium text-foreground">
                        {Math.round((goal.current / goal.limit) * 100)}%
                      </p>
                      <div className="w-20 h-2 bg-muted rounded-full mt-1">
                        <div 
                          className={`h-full rounded-full ${
                            goal.status === 'ok' ? 'bg-success' : 
                            goal.status === 'warning' ? 'bg-warning' : 'bg-danger'
                          }`}
                          style={{ width: `${Math.min((goal.current / goal.limit) * 100, 100)}%` }}
                        />
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </Card>
          </div>

          {/* Coluna da Direita */}
          <div>
            {/* Lista de Transações */}
            <Card className="p-6 bg-gradient-card shadow-card border-border">
              <div className="flex items-center space-x-2 mb-6">
                <DollarSign className="h-5 w-5 text-primary" />
                <h2 className="text-xl font-semibold text-foreground">Transações Recentes</h2>
              </div>
              
              <div className="space-y-3 max-h-96 overflow-y-auto">
                {transactions.map(transaction => (
                  <div key={transaction.id} className="flex items-center justify-between p-4 bg-background rounded-lg border border-border hover:shadow-card transition-shadow">
                    <div className="flex-1">
                      <div className="flex items-center justify-between">
                        <p className="font-medium text-foreground">{transaction.description}</p>
                        <p className={`font-semibold ${
                          transaction.type === 'income' ? 'text-success' : 'text-danger'
                        }`}>
                          {transaction.type === 'income' ? '+' : ''}{new Intl.NumberFormat('pt-BR', { 
                            style: 'currency', 
                            currency: 'BRL' 
                          }).format(transaction.value)}
                        </p>
                      </div>
                      <div className="flex items-center justify-between mt-1">
                        <p className="text-sm text-muted-foreground">
                          {transaction.category}{transaction.subcategory ? ` • ${transaction.subcategory}` : ''}
                        </p>
                        <p className="text-xs text-muted-foreground">
                          {new Date(transaction.date).toLocaleDateString('pt-BR')}
                        </p>
                      </div>
                    </div>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => handleRemoveTransaction(transaction.id)}
                      className="ml-4 text-muted-foreground hover:text-danger hover:bg-danger/10"
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </div>
                ))}
                
                {transactions.length === 0 && (
                  <div className="text-center py-8">
                    <p className="text-muted-foreground">Nenhuma transação encontrada</p>
                  </div>
                )}
              </div>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Index;