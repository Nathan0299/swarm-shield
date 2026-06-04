import { SwarmShield } from '../index';
import { ExecutionIntent } from '../types';

/**
 * Obsidian Shield Wrapper for CrewAI (Node.js implementations)
 * 
 * Intercepts Task execution attempts by CrewAI agents to ensure they
 * conform to strict role-based domain boundaries.
 */
export class CrewAIShieldWrapper {
    private shield: SwarmShield;

    constructor(shield: SwarmShield) {
        this.shield = shield;
    }

    /**
     * Secures a CrewAI Agent's task execution cycle.
     * 
     * @param agentId The unique CrewAI agent ID.
     * @param role The assigned CrewAI role (e.g., 'Senior Researcher').
     * @param taskDescription The goal the agent is trying to achieve.
     * @param llmGeneratedAction The raw JSON or text output from the agent's LLM.
     * @returns The cryptographic execution receipt if authorized.
     */
    public async secureTaskExecution(
        agentId: string,
        role: string,
        taskDescription: string,
        llmGeneratedAction: string
    ): Promise<any> {
        const intent: ExecutionIntent = {
            agentId,
            claimedRole: role,
            rawLLMOutput: llmGeneratedAction,
            targetTool: taskDescription
        };

        // Execution Shield intercepts the task before the CrewAI agent can act.
        // It physically blocks "role drift" (e.g., a Researcher trying to use a Writer tool).
        const receipt = await this.shield.executeIntent(intent);
        
        console.log(`[CrewAI_Shield] Task authorized for agent ${agentId}. Receipt: ${receipt.hash}`);
        return receipt;
    }
}
