export type UserRole = "PARENT" | "EMPLOYEE" | "ADMIN"

export type OrderStatus = "PENDING" | "CONFIRMED" | "COMPLETED" | "CANCELLED" | "REFUNDED"

export type FoodType = "BREAKFAST" | "LUNCH" | "SNACK" | "DRINK" | "DESSERT"

export type TransactionType = "DEPOSIT" | "PAYMENT" | "REFUND" | "WITHDRAWAL"

export interface User {
  id: string
  email: string
  full_name: string
  role: UserRole
  phone?: string
  created_at: string
  updated_at: string
}

export interface Student {
  id: string
  student_code: string
  full_name: string
  grade: string
  parent_id: string
  wallet_address?: string
  allergies?: string
  is_active: boolean
  created_at: string
  updated_at: string
}

export interface Menu {
  id: string
  menu_date: string
  is_active: boolean
  created_by?: string
  created_at: string
  updated_at: string
}

export interface FoodItem {
  id: string
  menu_id: string
  name: string
  description?: string
  price: number
  food_type: FoodType
  image_url?: string
  is_available: boolean
  created_at: string
  updated_at: string
}

export interface Order {
  id: string
  order_number: string
  student_id: string
  menu_id: string
  parent_id: string
  total_amount: number
  status: OrderStatus
  blockchain_order_id?: string
  completed_by?: string
  completed_at?: string
  created_at: string
  updated_at: string
}

export interface OrderItem {
  id: string
  order_id: string
  food_item_id: string
  quantity: number
  unit_price: number
  subtotal: number
  created_at: string
}

export interface Transaction {
  id: string
  student_id: string
  order_id?: string
  transaction_type: TransactionType
  amount: number
  blockchain_tx_hash?: string
  concept: string
  processed_by?: string
  created_at: string
}

export interface OrderWithDetails extends Order {
  student: Student
  items: (OrderItem & { food_item: FoodItem })[]
}
