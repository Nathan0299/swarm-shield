import { ExecutionIntent, LLMIntent } from './types';

/**
 * Runtime Validation Engine
 * 
 * Ensures that all data passing into the Shield strictly conforms to the expected schemas
 * before any parsing or execution is attempted.
 */
export class ShieldValidator {
    
    /**
     * Validates the structure of the incoming ExecutionIntent payload.
     */
    static validateExecutionIntent(payload: any): asserts payload is ExecutionIntent {
        if (!payload || typeof payload !== 'object') {
            throw new Error('[VALIDATION_ERROR] ExecutionIntent must be an object.');
        }
        if (typeof payload.agentId !== 'string' || !payload.agentId.trim()) {
            throw new Error('[VALIDATION_ERROR] ExecutionIntent missing valid agentId string.');
        }
        if (typeof payload.claimedRole !== 'string' || !payload.claimedRole.trim()) {
            throw new Error('[VALIDATION_ERROR] ExecutionIntent missing valid claimedRole string.');
        }
        if (typeof payload.rawLLMOutput !== 'string') {
            throw new Error('[VALIDATION_ERROR] ExecutionIntent rawLLMOutput must be a string.');
        }
        if (typeof payload.targetTool !== 'string') {
            throw new Error('[VALIDATION_ERROR] ExecutionIntent targetTool must be a string.');
        }
    }

    /**
     * Validates the parsed JSON structure of the LLM output.
     */
    static validateLLMIntentStructure(parsedJson: any): asserts parsedJson is LLMIntent {
        if (!parsedJson || typeof parsedJson !== 'object') {
            throw new Error('[VALIDATION_ERROR] Parsed LLM intent must be an object.');
        }
        if (typeof parsedJson.agent_id !== 'string') {
            throw new Error('[VALIDATION_ERROR] LLM intent missing required agent_id string.');
        }
        if (typeof parsedJson.role !== 'string') {
            throw new Error('[VALIDATION_ERROR] LLM intent missing required role string.');
        }
        if (typeof parsedJson.action !== 'string') {
            throw new Error('[VALIDATION_ERROR] LLM intent missing required action string.');
        }
        if (!parsedJson.parameters || typeof parsedJson.parameters !== 'object') {
            throw new Error('[VALIDATION_ERROR] LLM intent missing parameters object.');
        }
    }
}
