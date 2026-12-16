import { useIsMobile } from '@/hooks/use-mobile';
import { router } from '@inertiajs/react';
import { Plus } from 'lucide-react';
import { Button } from './ui/button';

interface ButtonAddProps {
    route: string;
    label?: string;
    variant?: 'default' | 'link' | 'destructive' | 'outline' | 'secondary' | 'ghost' | null | undefined;
    tabIndex?: number;
    className?: string;
}

export default function ButtonAdd({ route, label, variant, tabIndex, className }: ButtonAddProps) {
    const isMobile = useIsMobile();

    return (
        <Button tabIndex={tabIndex} onClick={() => router.get(route)} size={'sm'} variant={variant ?? 'outline'} className={className}>
            <Plus /> {isMobile ? null : label ? label : 'New'}
        </Button>
    );
}
