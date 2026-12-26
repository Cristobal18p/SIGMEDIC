import { Button } from "./ui/button";

interface MostrarMasProps {
  total: number;
  visibles: number;
  onMostrar: () => void;
}

export function MostrarMas({ total, visibles, onMostrar }: MostrarMasProps) {
  if (total <= visibles) return null;

  return (
    <Button variant="outline" className="w-full" onClick={onMostrar}>
      Mostrar más ({visibles} de {total})
    </Button>
  );
}
