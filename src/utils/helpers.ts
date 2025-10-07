import { Lead, LeadFormData } from '@types/index';

// Validação de email
export const isValidEmail = (email: string): boolean => {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return emailRegex.test(email);
};

// Formatação de telefone brasileiro
export const formatPhone = (phone: string): string => {
  // Remove tudo que não é dígito
  const cleaned = phone.replace(/\D/g, '');
  
  // Aplica máscara (XX) XXXXX-XXXX ou (XX) XXXX-XXXX
  if (cleaned.length === 11) {
    return cleaned.replace(/(\d{2})(\d{5})(\d{4})/, '($1) $2-$3');
  } else if (cleaned.length === 10) {
    return cleaned.replace(/(\d{2})(\d{4})(\d{4})/, '($1) $2-$3');
  }
  
  return phone;
};

// Gera ID único
export const generateId = (): string => {
  return Date.now().toString(36) + Math.random().toString(36).substr(2);
};

// Gera data atual no fuso horário do Brasil (UTC-3)
export const getCurrentDateBrazil = (): string => {
  const now = new Date();
  // Ajusta para o fuso horário do Brasil (UTC-3)
  const brazilTime = new Date(now.getTime() - (3 * 60 * 60 * 1000));
  return brazilTime.toISOString();
};

// Converte LeadFormData para Lead
export const formDataToLead = (formData: LeadFormData): Lead => {
  return {
    id: generateId(),
    nome: formData.nome.trim(),
    email: formData.email.trim().toLowerCase(),
    telefone: formData.telefone.trim(),
    empresa: formData.empresa.trim(),
    observacao: formData.observacao.trim(),
    dataCaptacao: getCurrentDateBrazil(),
  };
};

// Validação do formulário de lead
export const validateLeadForm = (formData: LeadFormData): { isValid: boolean; errors: string[] } => {
  const errors: string[] = [];

  if (!formData.nome.trim()) {
    errors.push('Nome é obrigatório');
  }

  if (!formData.email.trim()) {
    errors.push('Email é obrigatório');
  } else if (!isValidEmail(formData.email)) {
    errors.push('Email inválido');
  }

  if (!formData.telefone.trim()) {
    errors.push('Telefone é obrigatório');
  }

  if (!formData.empresa.trim()) {
    errors.push('Empresa é obrigatória');
  }

  return {
    isValid: errors.length === 0,
    errors,
  };
};

// Formatação de data para exibição
export const formatDate = (isoString: string): string => {
  const date = new Date(isoString);
  return date.toLocaleDateString('pt-BR', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
    timeZone: 'America/Sao_Paulo',
  });
};
