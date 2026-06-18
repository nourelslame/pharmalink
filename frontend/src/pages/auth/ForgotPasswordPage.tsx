import React, { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { Link } from 'react-router-dom';
import { toast } from 'sonner';
import { Mail, ArrowLeft } from 'lucide-react';
import { api } from '../../lib/api';
import { Input } from '../../components/ui/Input';
import { Button } from '../../components/ui/Button';

const schema = z.object({
  email: z.string().email('Format email invalide'),
});

type FormData = z.infer<typeof schema>;

export const ForgotPasswordPage: React.FC = () => {
  const [isLoading, setIsLoading] = useState(false);
  const [isSent, setIsSent] = useState(false);

  const { register, handleSubmit, formState: { errors } } = useForm<FormData>({
    resolver: zodResolver(schema),
  });

  const onSubmit = async (data: FormData) => {
    try {
      setIsLoading(true);
      await api.post('/auth/forgot-password', data);
      setIsSent(true);
      toast.success('Email envoyé avec succès !');
    } catch (error: any) {
      toast.error(error.response?.data?.message || 'Une erreur est survenue');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="w-full max-w-md">
      <div className="glass-card p-8 sm:p-10 text-center">
        <h2 className="text-3xl font-bold text-white mb-2">Mot de passe oublié ?</h2>
        <p className="text-slate-400 mb-8">
          Entrez votre adresse email et nous vous enverrons un lien pour réinitialiser votre mot de passe.
        </p>

        {isSent ? (
          <div className="text-center">
            <div className="w-16 h-16 bg-emerald-500/20 text-emerald-400 rounded-full flex items-center justify-center mx-auto mb-4 border border-emerald-500/30">
              <Mail size={32} />
            </div>
            <p className="text-white mb-6">Consultez votre boîte mail (et vos spams).</p>
            <Link to="/auth/login" className="text-blue-400 hover:text-blue-300 font-medium inline-flex items-center gap-2">
              <ArrowLeft size={16} /> Retour à la connexion
            </Link>
          </div>
        ) : (
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-6 text-start">
            <Input
              label="Adresse email"
              type="email"
              placeholder="vous@exemple.com"
              leftIcon={<Mail size={18} />}
              error={errors.email?.message}
              {...register('email')}
            />

            <Button type="submit" className="w-full" isLoading={isLoading}>
              Envoyer le lien
            </Button>

            <div className="text-center mt-6">
              <Link to="/auth/login" className="text-slate-400 hover:text-white transition-colors text-sm inline-flex items-center gap-2">
                <ArrowLeft size={16} /> Retour
              </Link>
            </div>
          </form>
        )}
      </div>
    </div>
  );
};
