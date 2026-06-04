import { SwarmShield } from '../index';
import { ExecutionIntent } from '../types';

/**
 * Obsidian Shield Wrapper for LangChain / LangGraph
 * 
 * Provides a drop-in middleware for LangGraph ToolNodes.
 * Forces all LLM tool calls through the mathematical execution shield before execution.
 */
export class LangGraphShieldWrapper {
    private shield: SwarmShield;

    constructor(shield: SwarmShield) {
        this.shield = shield;
    }

    /**
     * Wraps a standard LangChain/LangGraph tool execution function.
     * 
     * @param agentId The unique identifier of the LangGraph agent.
     * @param claimedRole The role defined in the agent's system prompt.
     * @param toolName The name of the target LangChain tool.
     * @param originalExecutor The original function that executes the tool.
     * @returns A secure executor function that intercepts prompt injections.
     */
    public wrapToolExecutor(
        agentId: string, 
        claimedRole: string, 
        toolName: string, 
        originalExecutor: (input: string) => Promise<string>
    ) {
        return async (toolInput: string): Promise<string> => {
            const intent: ExecutionIntent = {
                agentId,
                claimedRole,
                rawLLMOutput: toolInput,
                targetTool: toolName
            };

            // 1. Force the tool input through the mathematical shield
            // If the LLM was injected, the SwarmShield will throw a ConstitutionalViolation.
            const receipt = await this.shield.executeIntent(intent);

            // 2. If the shield passes it (status SUCCESS), execute the actual tool.
            // The receipt hash guarantees cryptographic lineage.
            console.log(`[LangGraph_Shield] Tool execution authorized. Receipt: ${receipt.hash}`);
            return await originalExecutor(toolInput);
        };
    }
}
