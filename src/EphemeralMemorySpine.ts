/**
 * Ephemeral Memory Spine (SDK Version)
 * 
 * Provides an isolated, temporary, in-memory state store for an 
 * individual autonomous agent.
 */
export class EphemeralMemorySpine {
    private state: Map<string, any>;
    private agentId: string;
    private maxKeys: number;

    constructor(agentId: string, maxKeys = 1000) {
        this.agentId = agentId;
        this.state = new Map();
        this.maxKeys = maxKeys;
    }

    set(key: string, value: any): void {
        if (this.state.size >= this.maxKeys && !this.state.has(key)) {
            throw new Error(`[MEMORY_SPINE_ERROR] Agent ${this.agentId} exceeded max keys (${this.maxKeys}).`);
        }
        this.state.set(key, JSON.parse(JSON.stringify(value)));
    }

    get(key: string): any {
        const val = this.state.get(key);
        return val !== undefined ? JSON.parse(JSON.stringify(val)) : null;
    }

    delete(key: string): boolean {
        return this.state.delete(key);
    }

    clear(): void {
        this.state.clear();
    }

    dump(): Record<string, any> {
        return Object.fromEntries(this.state);
    }
}
