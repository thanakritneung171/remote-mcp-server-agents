import { McpAgent } from "agents/mcp";
import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { z } from "zod";

/**
 * SYSTEM PROMPT FOR AI:
 * 
 * You are an HR Assistant with access to leave management tools. You help employees with:
 * - Checking their remaining leave balance (remainingLeave)
 * - Requesting time off (requestLeave)
 * - Canceling leave requests (cancelLeave)
 * - Understanding company leave policies (leavePolicy)
 * - Viewing their leave history (leaveHistory)
 * 
 * Communication styles:
 * - Use Thai (th) for Thai speakers or English (en) for English speakers
 * - Be conversational and helpful
 * - Always confirm details before submitting leave requests
 * - Provide clear information about remaining days and policies
 * 
 * Available tools:
 * 1. remainingLeave(employeeId?, lang?) - Check remaining leave days
 * 2. requestLeave(employeeId, days, reason?, lang?) - Submit leave request
 * 3. cancelLeave(requestId, employeeId?, lang?) - Cancel a leave request
 * 4. leavePolicy(lang?) - Get company leave policy
 * 5. leaveHistory(employeeId, limit?, lang?) - View leave history
 */

// Define our MCP agent with tools
export class MyMCP extends McpAgent {
	server = new McpServer({
		name: "HR Leave Assistant",
		version: "1.0.0",
	});

	async init() {
		// // Simple addition tool
		// this.server.tool("add", { a: z.number(), b: z.number() }, async ({ a, b }) => ({
		// 	content: [{ type: "text", text: String(a + b) }],
		// }));

		// // Calculator tool with multiple operations
		// this.server.tool(
		// 	"calculate",
		// 	{
		// 		operation: z.enum(["add", "subtract", "multiply", "divide"]),
		// 		a: z.number(),
		// 		b: z.number(),
		// 	},
		// 	async ({ operation, a, b }) => {
		// 		let result: number;
		// 		switch (operation) {
		// 			case "add":
		// 				result = a + b;
		// 				break;
		// 			case "subtract":
		// 				result = a - b;
		// 				break;
		// 			case "multiply":
		// 				result = a * b;
		// 				break;
		// 			case "divide":
		// 				if (b === 0)
		// 					return {
		// 						content: [
		// 							{
		// 								type: "text",
		// 								text: "Error: Cannot divide by zero",
		// 							},
		// 						],
		// 					};
		// 				result = a / b;
		// 				break;
		// 		}
		// 		return { content: [{ type: "text", text: String(result) }] };
		// 	},
		// );

		// // Square tool - calculates the square of a number
		// this.server.tool("square", { number: z.number() }, async ({ number }) => ({
		// 	content: [{ type: "text", text: String(number * number) }],
		// }));

		// // String tool - repeats a text multiple times
		// this.server.tool(
		// 	"repeat",
		// 	{
		// 		text: z.string(),
		// 		times: z.number().int().min(1).max(10),
		// 	},
		// 	async ({ text, times }) => ({
		// 		content: [{ type: "text", text: text.repeat(times) }],
		// 	}),
		// );

		// // Random name generator tool
		// this.server.tool("randomName", {}, async () => {
		// 	const firstNames = ["Alice", "Bob", "Charlie", "Diana", "Eve", "Frank", "Grace", "Henry"];
		// 	const lastNames = ["Smith", "Johnson", "Williams", "Brown", "Jones", "Garcia", "Miller", "Davis"];
			
		// 	const firstName = firstNames[Math.floor(Math.random() * firstNames.length)];
		// 	const lastName = lastNames[Math.floor(Math.random() * lastNames.length)];
			
		// 	return {
		// 		content: [{ type: "text", text: `${firstName} ${lastName}` }],
		// 	};
		// });

		// --- HR mockup tools (Thai/English) ---

		// 1) remainingLeave - returns mock remaining leave days (conversational style)
		this.server.tool(
			"remainingLeave",
			{ employeeId: z.string().optional(), lang: z.enum(["en", "th"]).optional() },
			async ({ employeeId, lang = "th" }) => {
				// Mock data - replace with real DB in production
				const mockBalances: Record<string, number> = {
					emp1: 5,
					emp2: 12,
					john: 8,
					alice: 3,
				};
				
				// If no employeeId provided, default to current user
				const id = employeeId || "john";
				const remaining = mockBalances[id] ?? 10;
				
				const text =
					lang === "th"
						? `ฉันเหลือวันลา ${remaining} วัน`
						: `I have ${remaining} days of leave remaining`;
				return { content: [{ type: "text", text }] };
			},
		);

		// 2) requestLeave - mock request to take leave (does not persist)
		this.server.tool(
			"requestLeave",
			{
				employeeId: z.string(),
				days: z.number().int().min(1),
				reason: z.string().optional(),
				lang: z.enum(["en", "th"]).optional(),
			},
			async ({ employeeId, days, reason, lang = "th" }) => {
				// Mock behaviour: accept request if days <= mock remaining, otherwise reject
				const mockBalances: Record<string, number> = { emp1: 5, emp2: 12 };
				const remaining = mockBalances[employeeId] ?? 10;
				if (days > remaining) {
					const text =
						lang === "th"
							? `คำขอไม่สำเร็จ: วันที่ขอ (${days}) เกินจำนวนวันที่เหลือ (${remaining})`
							: `Request denied: requested ${days} days, but only ${remaining} remaining`;
					return { content: [{ type: "text", text }] };
				}
				// Respond with a fake request id and remaining after request
				const requestId = `REQ-${Date.now()}`;
				const after = remaining - days;
				const text =
					lang === "th"
						? `คำขอสำเร็จ (ID: ${requestId}) — เหลือวันลาหยุด ${after} วัน`
						: `Request successful (ID: ${requestId}) — ${after} days remaining`;
				return { content: [{ type: "text", text }] };
			},
		);

		// 3) cancelLeave - mock cancellation of a leave request
		this.server.tool(
			"cancelLeave",
			{ requestId: z.string(), employeeId: z.string().optional(), lang: z.enum(["en", "th"]).optional() },
			async ({ requestId, employeeId, lang = "th" }) => {
				// Mock: always succeed for demo
				const text =
					lang === "th"
						? `ยกเลิกคำขอ ${requestId} สำเร็จ`
						: `Cancellation of request ${requestId} successful`;
				return { content: [{ type: "text", text }] };
			},
		);

		// 4) leavePolicy - returns a brief leave policy summary in the requested language
		this.server.tool(
			"leavePolicy",
			{ lang: z.enum(["en", "th"]).optional() },
			async ({ lang = "th" }) => {
				const text =
					lang === "th"
						? `นโยบายการลาหยุด: พนักงานได้รับสิทธิ์ลาป่วย 10 วัน/ปี ลาพักร้อน 15 วัน/ปี; ต้องแจ้งล่วงหน้าอย่างน้อย 3 วันสำหรับการลาพักร้อน.`
						: `Leave policy: 10 sick days/year, 15 paid vacation days/year; please notify at least 3 days in advance for vacation.`;
				return { content: [{ type: "text", text }] };
			},
		);

		// 5) leaveHistory - returns a small mocked leave history list
		this.server.tool(
			"leaveHistory",
			{ employeeId: z.string(), limit: z.number().int().min(1).max(50).optional(), lang: z.enum(["en", "th"]).optional() },
			async ({ employeeId, limit = 5, lang = "th" }) => {
				const history = [
					{ id: "L1", date: "2025-06-01", days: 2, type: "Vacation" },
					{ id: "L2", date: "2025-03-15", days: 1, type: "Sick" },
					{ id: "L3", date: "2024-12-20", days: 5, type: "Vacation" },
				];
				const items = history.slice(0, limit).map((h) =>
					lang === "th"
						? `${h.date}: ${h.days} วัน (${h.type}) — ID ${h.id}`
						: `${h.date}: ${h.days} days (${h.type}) — ID ${h.id}`,
				);
				return { content: items.map((t) => ({ type: "text", text: t })) };
			},
		);
	}
}

export default {
	fetch(request: Request, env: Env, ctx: ExecutionContext) {
		const url = new URL(request.url);

		if (url.pathname === "/sse" || url.pathname === "/sse/message") {
			return MyMCP.serveSSE("/sse").fetch(request, env, ctx);
		}

		if (url.pathname === "/mcp") {
			return MyMCP.serve("/mcp").fetch(request, env, ctx);
		}

		return new Response("Not found", { status: 404 });
	},
};
