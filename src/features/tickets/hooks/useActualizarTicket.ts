'use client';
import { fn_ejecutarComandoPlataforma,fn_consultarPlataforma } from '@/compartido/plataforma/cliente';
import { fn_obtenerEntornoPlataforma } from '@/compartido/plataforma/entorno';
import { useCallback, useState } from 'react';
import { fn_obtenerClienteSolicitudGraphql } from '@/compartido/api/graphql/cliente';
import { MUTACION_ACTUALIZAR_TICKET } from '@/features/tickets/servicios/graphql/actualizarTicket';
import { type EntradaActualizarTicket, type RespuestaActualizarTicket } from '@/features/tickets/servicios/graphql/tipos';

export function useActualizarTicket() {
    const [v_estaCargando, fn_asignarEstaCargando] = useState(false);
    const [v_error, fn_asignarError] = useState<Error | null>(null);

    const fn_actualizarTicket = useCallback(async (id: string, input: EntradaActualizarTicket) => {
        fn_asignarEstaCargando(true);
        fn_asignarError(null);
        try {
            const v_contexto=fn_obtenerEntornoPlataforma();
            if(v_contexto){
                const v_resumen=await fn_consultarPlataforma<{version:number}>('/tickets/'+id);
                const v_accion=input.usuarioAsignadoId?'assign':input.estadoId===3?'start':input.estadoId===5?'resolve':input.estadoId===4?'cancel':null;
                if(!v_accion)throw new Error('Actualiza los datos del ticket desde su bandeja.');
                const v_resultado=await fn_ejecutarComandoPlataforma<{id:number;estado:number}>('/tickets/'+id+'/'+v_accion,'POST',{version:v_resumen.version,...(v_accion==='assign'?{usuarioId:input.usuarioAsignadoId}:{})},v_contexto.actor.admin,'Actualizar ticket #'+id);
                return v_resultado;
            }
            const v_resultado = await fn_obtenerClienteSolicitudGraphql<RespuestaActualizarTicket>(
                MUTACION_ACTUALIZAR_TICKET,
                { variables: { id, input } }
            );
            return v_resultado.updateTicket;
        } catch (err) {
            fn_asignarError(err as Error);
            throw err;
        } finally {
            fn_asignarEstaCargando(false);
        }
    }, []);

    return { updateTicket: fn_actualizarTicket, loading: v_estaCargando, error: v_error };
}