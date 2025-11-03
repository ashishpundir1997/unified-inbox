import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

async function main() {
	// Create team
	const team = await prisma.team.upsert({
		where: { id: "seed-team" },
		update: {},
		create: {
			id: "seed-team",
			name: "Demo Team",
		},
	});

	// Create user
	const user = await prisma.user.upsert({
		where: { email: "demo@example.com" },
		update: {},
		create: {
			name: "Demo User",
			email: "demo@example.com",
			passwordHash: "",
			teamId: team.id,
		},
	});

	// Create channels (SMS, WHATSAPP, EMAIL)
	const [sms, whatsapp, email] = await Promise.all([
		prisma.channel.upsert({
			where: { id: "seed-sms" },
			update: {},
			create: { id: "seed-sms", name: "SMS", type: "SMS", teamId: team.id },
		}),
		prisma.channel.upsert({
			where: { id: "seed-wa" },
			update: {},
			create: { id: "seed-wa", name: "WhatsApp", type: "WHATSAPP", teamId: team.id },
		}),
		prisma.channel.upsert({
			where: { id: "seed-email" },
			update: {},
			create: { id: "seed-email", name: "Email", type: "EMAIL", teamId: team.id },
		}),
	]);

	// Create contact
	const contact = await prisma.contact.upsert({
		where: { id: "seed-contact" },
		update: {},
		create: {
			id: "seed-contact",
			displayName: "Alice Johnson",
			teamId: team.id,
			identifiers: {
				create: [
					{ type: "PHONE", value: "+15555550100", isPrimary: true },
					{ type: "EMAIL", value: "alice@example.com" },
				],
			},
		},
	});

	// Create thread
	const thread = await prisma.thread.upsert({
		where: { id: "seed-thread" },
		update: {},
		create: {
			id: "seed-thread",
			teamId: team.id,
			contactId: contact.id,
		},
	});

	// Create message in thread (SMS)
	await prisma.message.create({
		data: {
			threadId: thread.id,
			channelId: sms.id,
			contactId: contact.id,
			direction: "INBOUND",
			status: "DELIVERED",
			body: "Hello from the seed script!",
			createdById: user.id,
		},
	});
}

main()
	.then(async () => {
		await prisma.$disconnect();
	})
	.catch(async (e) => {
		console.error(e);
		await prisma.$disconnect();
		process.exit(1);
	});
