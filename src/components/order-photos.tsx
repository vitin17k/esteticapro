"use client";
import React, { useState } from 'react';
import { Camera, Images } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';

export function OrderPhotos({ label, photos, onChange }: {label: string; photos: string[]; onChange: (p: string[]) => void}) {
  const [busy,setBusy] = useState(false);
  const [error,setError] = useState('');
  const [preview,setPreview] = useState<string|null>(null);
  async function add(event: React.ChangeEvent<HTMLInputElement>) {
    const files = Array.from(event.target.files || []).slice(0, Math.max(0,4-photos.length));
    event.target.value = '';
    setBusy(true); setError('');
    const next = [...photos];
    try {
      for (const file of files) {
        if (!file.type.startsWith('image/')) throw Error('Selecione uma fotografia JPG ou PNG.');
        const bitmap = await createImageBitmap(file);
        const ratio = Math.min(1, 800 / Math.max(bitmap.width, bitmap.height));
        const canvas = document.createElement('canvas');
        canvas.width = Math.max(1, Math.round(bitmap.width * ratio));
        canvas.height = Math.max(1, Math.round(bitmap.height * ratio));
        const ctx = canvas.getContext('2d');
        if (!ctx) { bitmap.close(); throw Error('Não foi possível processar a foto.'); }
        ctx.drawImage(bitmap, 0, 0, canvas.width, canvas.height); bitmap.close();
        next.push(canvas.toDataURL('image/jpeg', 0.55));
      }
      onChange(next);
    } catch { setError('Não foi possível ler a foto. Tente JPG ou PNG.'); }
    finally { setBusy(false); }
  }
  return <div className="space-y-2">
    <p className="font-medium text-sm">{label} ({photos.length}/4)</p>
    <div className="grid grid-cols-2 gap-2">{photos.map((p,i)=><div key={i} className="relative"><button type="button" className="block w-full" onClick={()=>setPreview(p)}><img src={p} alt={label+' '+(i+1)} className="aspect-video w-full object-cover rounded-lg" /></button><Button type="button" variant="secondary" size="sm" className="absolute top-1 right-1" aria-label="Remover foto" onClick={()=>onChange(photos.filter((_,j)=>i!==j))}>×</Button></div>)}</div>
    {photos.length<4 && <div className="grid grid-cols-2 gap-2"><label className="relative cursor-pointer min-h-12 border border-border rounded-xl bg-secondary/50 flex flex-col items-center justify-center gap-1 py-2 text-sm font-medium focus-within:ring-2 focus-within:ring-primary"><Camera className="w-5 h-5 text-blue-300"/> Câmera<input type="file" aria-label={label+' - Câmera'} accept="image/*" capture="environment" disabled={busy} onChange={add} className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"/></label><label className="relative cursor-pointer min-h-12 border border-border rounded-xl bg-secondary/50 flex flex-col items-center justify-center gap-1 py-2 text-sm font-medium focus-within:ring-2 focus-within:ring-primary"><Images className="w-5 h-5 text-blue-300"/> Galeria<input type="file" aria-label={label+' - Galeria'} accept="image/*" multiple disabled={busy} onChange={add} className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"/></label></div>}
    {busy&&<p className="text-xs">Processando fotos…</p>}{error&&<p role="alert" className="text-red-400 text-sm">{error}</p>}
    <Dialog open={!!preview} onOpenChange={open=>{if(!open)setPreview(null)}}><DialogContent className="glass-card max-w-lg"><DialogHeader><DialogTitle>{label}</DialogTitle></DialogHeader>{preview&&<img src={preview} alt="Foto ampliada" className="w-full rounded-xl"/>}</DialogContent></Dialog>
    <p className="text-xs text-muted-foreground">Opcional. As fotos são compactadas e salvas junto com a ordem.</p>
  </div>;
}
