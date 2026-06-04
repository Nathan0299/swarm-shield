/**
 * LLM Swarm Adapter (SDK Version)
 * 
 * Parses raw JSON outputs from autonomous LLM agents into standard MRECL.
 */

import { LLMIntent } from './types';
import { ShieldValidator } from './validation';

export class LLMSwarmAdapter {
    static parseRawLLMOutput(rawJson: string): LLMIntent {
        try {
            const parsed = JSON.parse(rawJson);
            ShieldValidator.validateLLMIntentStructure(parsed);
            return parsed;
        } catch (e: any) {
            throw new Error(`[ADAPTER_ERROR] Failed to parse LLM output: ${e.message}`);
        }
    }

    static translateToMRECL(intent: LLMIntent): string {
        if (intent.role === 'SWARM_TRADER') {
            return this.buildTraderMRECL(intent);
        } else if (intent.role === 'SWARM_SCOUT') {
            return this.buildScoutMRECL(intent);
        } else {
            throw new Error(`[ADAPTER_ERROR] Unsupported agent role: ${intent.role}`);
        }
    }

    private static buildTraderMRECL(intent: LLMIntent): string {
        const { asset, qty } = intent.parameters;
        if (!asset || !qty) {
            throw new Error('[ADAPTER_ERROR] Trader intent missing asset or qty parameters.');
        }
        return `INTENT execute_trade ACTION ${intent.action.toUpperCase()} TARGET ${asset} AMOUNT ${qty}`;
    }

    private static buildScoutMRECL(intent: LLMIntent): string {
        const { target_domain } = intent.parameters;
        if (!target_domain) {
            throw new Error('[ADAPTER_ERROR] Scout intent missing target_domain parameter.');
        }
        return `INTENT gather_intelligence ACTION SCAN TARGET ${target_domain}`;
    }
}
