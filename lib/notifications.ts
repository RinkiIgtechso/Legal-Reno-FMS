import { ObjectId } from "mongodb"
import { getDb } from "./db"
import { Notification } from "./db/schema"

export interface CreateNotificationParams {
  userId: ObjectId | string
  type: Notification["type"]
  title: string
  message: string
  relatedId?: ObjectId | string
  relatedType?: "tender" | "contract"
}

export async function createNotification(params: CreateNotificationParams) {
  const db = await getDb()
  
  const notification: Omit<Notification, "_id"> = {
    userId: typeof params.userId === "string" ? new ObjectId(params.userId) : params.userId,
    type: params.type,
    title: params.title,
    message: params.message,
    relatedId: params.relatedId ? (typeof params.relatedId === "string" ? new ObjectId(params.relatedId) : params.relatedId) : undefined,
    relatedType: params.relatedType,
    read: false,
    createdAt: new Date(),
  }

  const result = await db.collection<Notification>("notifications").insertOne(notification as Notification)
  return result.insertedId
}

export async function getUserNotifications(userId: string | ObjectId, limit = 50) {
  const db = await getDb()
  const userObjectId = typeof userId === "string" ? new ObjectId(userId) : userId

  const notifications = await db
    .collection<Notification>("notifications")
    .find({ userId: userObjectId })
    .sort({ createdAt: -1 })
    .limit(limit)
    .toArray()

  return notifications
}

export async function getUnreadCount(userId: string | ObjectId) {
  const db = await getDb()
  const userObjectId = typeof userId === "string" ? new ObjectId(userId) : userId

  const count = await db
    .collection<Notification>("notifications")
    .countDocuments({ userId: userObjectId, read: false })

  return count
}

export async function markAsRead(notificationId: string | ObjectId) {
  const db = await getDb()
  const notifObjectId = typeof notificationId === "string" ? new ObjectId(notificationId) : notificationId

  await db
    .collection<Notification>("notifications")
    .updateOne({ _id: notifObjectId }, { $set: { read: true } })
}

export async function markAllAsRead(userId: string | ObjectId) {
  const db = await getDb()
  const userObjectId = typeof userId === "string" ? new ObjectId(userId) : userId

  await db
    .collection<Notification>("notifications")
    .updateMany({ userId: userObjectId, read: false }, { $set: { read: true } })
}

export async function deleteNotification(notificationId: string | ObjectId) {
  const db = await getDb()
  const notifObjectId = typeof notificationId === "string" ? new ObjectId(notificationId) : notificationId

  await db
    .collection<Notification>("notifications")
    .deleteOne({ _id: notifObjectId })
}

// Función para notificar sobre licitaciones próximas a vencer
export async function notifyUpcomingDeadlines() {
  const db = await getDb()
  const now = new Date()
  const threeDaysFromNow = new Date(now.getTime() + 3 * 24 * 60 * 60 * 1000)

  // Buscar licitaciones que vencen en los próximos 3 días
  const tenders = await db
    .collection("tenders")
    .find({
      deadline: { $gte: now, $lte: threeDaysFromNow },
      status: { $in: ["open", "in-progress"] },
    })
    .toArray()

  for (const tender of tenders) {
    const daysUntilDeadline = Math.ceil((tender.deadline.getTime() - now.getTime()) / (1000 * 60 * 60 * 24))
    
    await createNotification({
      userId: tender.userId,
      type: "tender_deadline",
      title: `Licitación próxima a vencer: ${tender.title}`,
      message: `La licitación "${tender.title}" vence en ${daysUntilDeadline} día(s). Fecha límite: ${tender.deadline.toLocaleDateString()}`,
      relatedId: tender._id,
      relatedType: "tender",
    })

    // Notificar también a los miembros del equipo
    if (tender.team && tender.team.length > 0) {
      for (const member of tender.team) {
        await createNotification({
          userId: member.userId,
          type: "tender_deadline",
          title: `Licitación próxima a vencer: ${tender.title}`,
          message: `La licitación "${tender.title}" en la que participas vence en ${daysUntilDeadline} día(s).`,
          relatedId: tender._id,
          relatedType: "tender",
        })
      }
    }
  }

  return tenders.length
}

// Función para notificar sobre contratos próximos a expirar
export async function notifyExpiringContracts() {
  const db = await getDb()
  const now = new Date()
  const thirtyDaysFromNow = new Date(now.getTime() + 30 * 24 * 60 * 60 * 1000)

  // Buscar contratos que expiran en los próximos 30 días
  const contracts = await db
    .collection("contracts")
    .find({
      endDate: { $gte: now, $lte: thirtyDaysFromNow },
      status: "active",
    })
    .toArray()

  for (const contract of contracts) {
    const daysUntilExpiry = Math.ceil((contract.endDate.getTime() - now.getTime()) / (1000 * 60 * 60 * 24))
    
    await createNotification({
      userId: contract.userId,
      type: "contract_expiring",
      title: `Contrato próximo a expirar: ${contract.name}`,
      message: `El contrato "${contract.name}" con ${contract.client} expira en ${daysUntilExpiry} día(s). Fecha de expiración: ${contract.endDate.toLocaleDateString()}`,
      relatedId: contract._id,
      relatedType: "contract",
    })
  }

  return contracts.length
}
