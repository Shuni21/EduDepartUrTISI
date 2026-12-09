import { Injectable } from '@nestjs/common';

type SessionRevokedListener = (sessionId: number) => void;

/**
 * Позволяет gateway'ям узнать, что сессия отозвана (logout, смена пароля,
 * удаление сессии администратором), и сразу закрыть связанные сокеты,
 * не дожидаясь истечения access-токена.
 */
@Injectable()
export class WebSocketSessionRegistry {
    private readonly listeners = new Set<SessionRevokedListener>();

    onSessionRevoked(listener: SessionRevokedListener): () => void {
        this.listeners.add(listener);

        return () => {
            this.listeners.delete(listener);
        };
    }

    notifySessionRevoked(sessionId: number): void {
        for (const listener of this.listeners) {
            listener(sessionId);
        }
    }
}
