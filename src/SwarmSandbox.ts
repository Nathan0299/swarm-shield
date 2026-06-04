import { EphemeralMemorySpine } from './EphemeralMemorySpine';
import { ExecutionReceiptLedger } from './ExecutionReceiptLedger';

/**
 * Swarm OCL VM Sandbox (SDK Version)
 * 
 * Decoupled from osckBus. Executes validated MRECL instructions in isolation
 * and returns cryptographic receipts.
 */
export class SwarmSandbox {
    private agentId: string;
    private role: string;
    private memorySpine: EphemeralMemorySpine;
    private ledger: ExecutionReceiptLedger;

    constructor(agentId: string, role: string, ledger: ExecutionReceiptLedger) {
        this.agentId = agentId;
        this.role = role;
        this.memorySpine = new EphemeralMemorySpine(agentId);
        this.ledger = ledger;
    }

    /**
     * Executes a validated MRECL instruction.
     */
    executeInstruction(mreclInstruction: string): any {
        try {
            // Simulated execution logic based on role boundaries
            if (mreclInstruction.startsWith('INTENT execute_trade')) {
                const amountMatch = mreclInstruction.match(/AMOUNT (\d+)/);
                if (amountMatch) {
                    this.memorySpine.set('last_trade_qty', parseInt(amountMatch[1], 10));
                }
                
                // Record success in local ledger instead of osckBus
                const receipt = this.ledger.record(this.agentId, this.role, mreclInstruction, 'SUCCESS');
                return { success: true, receipt };
                
            } else if (mreclInstruction.startsWith('INTENT gather_intelligence')) {
                const targetMatch = mreclInstruction.match(/TARGET (\w+)/);
                if (targetMatch) {
                    this.memorySpine.set('last_scan_target', targetMatch[1]);
                }
                
                const receipt = this.ledger.record(this.agentId, this.role, mreclInstruction, 'SUCCESS');
                return { success: true, receipt };
                
            } else {
                throw new Error(`UNAUTHORIZED_INSTRUCTION: MRECL action not permitted for role ${this.role}`);
            }
        } catch (error: any) {
            // Record failure in local ledger
            const receipt = this.ledger.record(this.agentId, this.role, mreclInstruction, 'VIOLATION_BLOCKED', error.message);
            return { success: false, error: error.message, receipt };
        }
    }

    getMemorySnapshot(): Record<string, any> {
        return this.memorySpine.dump();
    }
}
