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
      slug: "demo-team",
    },
  });

  // Create user
  const user = await prisma.user.upsert({
    where: { email: "demo@example.com" },
    update: {},
    create: {
      name: "Demo User",
      email: "demo@example.com",
    },
  });

  // Create channels (SMS, WHATSAPP, EMAIL)
  const [sms, whatsapp, email] = await Promise.all([
    prisma.channel.upsert({
      where: { id: "seed-sms" },
      update: {},
      create: {
        id: "seed-sms",
        name: "SMS",
        type: "SMS",
        identifier: "+15555550123",
        teamId: team.id,
      },
    }),
    prisma.channel.upsert({
      where: { id: "seed-wa" },
      update: {},
      create: {
        id: "seed-wa",
        name: "WhatsApp",
        type: "WHATSAPP",
        identifier: "whatsapp:+15555550123",
        teamId: team.id,
      },
    }),
    prisma.channel.upsert({
      where: { id: "seed-email" },
      update: {},
      create: {
        id: "seed-email",
        name: "Email",
        type: "EMAIL",
        identifier: "noreply@example.com",
        teamId: team.id,
      },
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
      ownerId: user.id,
      subject: "Demo conversation",
    },
  });

  // Create messages in thread across channels
  await prisma.message.create({
    data: {
      threadId: thread.id,
      channelId: sms.id,
      channelType: "SMS",
      direction: "INBOUND",
      status: "DELIVERED",
      body: "Hello from the seed script! (SMS)",
    },
  });

  await prisma.message.create({
    data: {
      threadId: thread.id,
      channelId: whatsapp.id,
      channelType: "WHATSAPP",
      direction: "INBOUND",
      status: "DELIVERED",
      body: "Hey there from WhatsApp!",
    },
  });

  await prisma.message.create({
    data: {
      threadId: thread.id,
      channelId: email.id,
      channelType: "EMAIL",
      direction: "INBOUND",
      status: "DELIVERED",
      subject: "Welcome",
      body: "This is a demo email message.",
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
