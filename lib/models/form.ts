import mongoose, { Schema, Document, Model } from 'mongoose'

export interface IForm extends Document {
  name: string
  systemSchema: Record<string, unknown>
  userSchema: Record<string, unknown>
  version: number
  updatedAt: Date
  updatedBy: string
}

const FormSchema = new Schema<IForm>(
  {
    name: { type: String, required: true },
    systemSchema: { type: Schema.Types.Mixed, default: {} },
    userSchema: { type: Schema.Types.Mixed, default: {} },
    version: { type: Number, default: 1 },
    updatedAt: { type: Date, default: Date.now },
    updatedBy: { type: String },
  },
  { timestamps: { updatedAt: true } }
)

FormSchema.index({ name: 1 })
FormSchema.index({ updatedAt: -1 })

const MongoUri = process.env.MONGODB_URI

let cached = global as unknown as { mongoose: Promise<typeof mongoose> | null }

if (!cached.mongoose) {
  cached.mongoose = MongoUri ? mongoose.connect(MongoUri) : null
}

export const Form: Model<IForm> =
  mongoose.models.Form || mongoose.model<IForm>('Form', FormSchema)

export async function connectDB(): Promise<typeof mongoose> {
  if (!MongoUri) {
    throw new Error('MONGODB_URI environment variable is not set')
  }
  return mongoose.connect(MongoUri)
}

export default Form
