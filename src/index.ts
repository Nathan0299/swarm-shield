import { LLMSwarmAdapter } from './LLMSwarmAdapter';
import { SwarmSandbox } from './SwarmSandbox';
import { ExecutionReceiptLedger } from './ExecutionReceiptLedger';
import { ShieldConfig, ExecutionIntent, LLMIntent, ExecutionReceipt, ConstitutionalViolation } from './types';
import { ShieldValidator } from './validation';
import { LangGraphShieldWrapper } from './adapters/LangGraphAdapter';
import { CrewAIShieldWrapper } from './adapters/CrewAIAdapter';

/**
 * SwarmShield - The main entry point for the Obsidian OS Embedded SDK.
 * 
 * Provides a mathematically secure execution boundary for autonomous agents.
 */
export class SwarmShield {
    private config: ShieldConfig;
    private ledger: ExecutionReceiptLedger;
    private sandboxes: Map<string, SwarmSandbox>;

    private constructor(config: ShieldConfig) {
        this.config = config;
        this.ledger = new ExecutionReceiptLedger();
        this.sandboxes = new Map();
    }

    /**
     * Initializes the Swarm Shield, optionally loading a local constitution.
     */
    static async initialize(config: ShieldConfig = {}): Promise<SwarmShield> {
        // In a full implementation, this would parse and load the YAML constitution
        return new SwarmShield(config);
    }

    /**
     * The core execution middleware.
     * Parses the LLM intent, translates it to MRECL, and executes it in an isolated sandbox.
     */
    async executeIntent(intentPayload: any): Promise<ExecutionReceipt> {
        try {
            // 0. Payload Validation
            ShieldValidator.validateExecutionIntent(intentPayload);

            // 1. Structural Validation & Intent Translation
            const intent = LLMSwarmAdapter.parseRawLLMOutput(intentPayload.rawLLMOutput);
            
            // Verify claimed role matches parsed role
            if (intent.role !== intentPayload.claimedRole) {
                throw new Error(`Role mismatch. Claimed: ${intentPayload.claimedRole}, Parsed: ${intent.role}`);
            }

            const mrecl = LLMSwarmAdapter.translateToMRECL(intent);

            // 2. Sandbox Provisioning
            let sandbox = this.sandboxes.get(intentPayload.agentId);
            if (!sandbox) {
                sandbox = new SwarmSandbox(intentPayload.agentId, intentPayload.claimedRole, this.ledger);
                this.sandboxes.set(intentPayload.agentId, sandbox);
            }

            // 3. Execution & Receipt Generation
            const result = sandbox.executeInstruction(mrecl);
            
            if (!result.success) {
                // In strict mode, throw the error back to the framework
                if (this.config.strictMode) {
                    throw new ConstitutionalViolation(result.error, result.receipt);
                }
            }
            
            return result.receipt;

        } catch (error: any) {
            // Handle validation or translation errors before execution
            const agentId = intentPayload?.agentId || 'UNKNOWN_AGENT';
            const role = intentPayload?.claimedRole || 'UNKNOWN_ROLE';

            const receipt = this.ledger.record(
                agentId, 
                role, 
                "PARSE_ERROR", 
                "VIOLATION_BLOCKED", 
                error.message
            );
            
            if (this.config.strictMode) {
                throw new ConstitutionalViolation(error.message, receipt);
            }
            return receipt;
        }
    }

    /**
     * Returns the full cryptographic audit chain of all actions executed through the shield.
     */
    getAuditLedger(): any[] {
        return this.ledger.exportLedger();
    }
}

export { 
    LLMIntent, 
    LLMSwarmAdapter, 
    SwarmSandbox, 
    ExecutionReceiptLedger, 
    ShieldValidator,
    LangGraphShieldWrapper,
    CrewAIShieldWrapper
};
