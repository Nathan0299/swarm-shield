import { randomUUID, createHash } from 'crypto';

/**
 * Headless Execution Receipt Ledger
 * 
 * Replaces the Obsidian OS DBResolver for the embedded SDK.
 * It provides a verifiable, in-memory cryptographically hashed audit chain
 * for all actions taken by an agent, satisfying compliance requirements
 * without needing a physical SQLite database.
 */
export class ExecutionReceiptLedger {
    private chain: any[] = [];
    private lastHash: string = "GENESIS_BLOCK_0000000000000000";

    /**
     * Records an executed intent and seals it with a cryptographic hash.
     */
    public record(agentId: string, role: string, action: string, status: string, error?: string): any {
        const timestamp = new Date().toISOString();
        const receiptId = randomUUID();
        
        const blockData = {
            receipt_id: receiptId,
            agent_id: agentId,
            role: role,
            action: action,
            status: status,
            error: error || null,
            timestamp: timestamp,
            previous_hash: this.lastHash
        };

        const currentHash = createHash('sha256').update(JSON.stringify(blockData)).digest('hex');
        
        const receipt = {
            ...blockData,
            hash: currentHash
        };

        this.chain.push(receipt);
        this.lastHash = currentHash;

        return receipt;
    }

    /**
     * Dumps the cryptographic chain for external auditing.
     */
    public exportLedger(): any[] {
        return JSON.parse(JSON.stringify(this.chain));
    }
}
