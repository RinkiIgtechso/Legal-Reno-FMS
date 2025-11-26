import { ObjectId } from "mongodb"
import { getCollection } from "../index"
import { Tender } from "../schema"

export async function createTender(data: Omit<Tender, "_id" | "createdAt" | "updatedAt">) {
  const tenders = await getCollection<Tender>("tenders")
  
  const newTender: Omit<Tender, "_id"> = {
    ...data,
    createdAt: new Date(),
    updatedAt: new Date(),
  }

  const result = await tenders.insertOne(newTender as any)
  return { ...newTender, _id: result.insertedId }
}

export async function getTenderById(id: string) {
  const tenders = await getCollection<Tender>("tenders")
  return tenders.findOne({ _id: new ObjectId(id) })
}

export async function getTendersByUserId(userId: string) {
  const tenders = await getCollection<Tender>("tenders")
  return tenders.find({ userId: new ObjectId(userId) }).toArray()
}

export async function updateTender(id: string, data: Partial<Tender>) {
  const tenders = await getCollection<Tender>("tenders")
  
  const result = await tenders.findOneAndUpdate(
    { _id: new ObjectId(id) },
    { $set: { ...data, updatedAt: new Date() } },
    { returnDocument: "after" }
  )

  return result
}

export async function deleteTender(id: string) {
  const tenders = await getCollection<Tender>("tenders")
  return tenders.deleteOne({ _id: new ObjectId(id) })
}
