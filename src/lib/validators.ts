import { z } from "zod";
import { isValidImageSrc } from "./format";

export const registerSchema = z
  .object({
    username: z
      .string()
      .trim()
      .min(3, "Имя пользователя должно содержать минимум 3 символа")
      .max(40, "Имя пользователя слишком длинное (макс. 40 символов)")
      .regex(
        /^[a-zA-Z0-9_.-]+$/,
        "Допустимы только латинские буквы, цифры, точка, дефис и подчёркивание"
      ),
    fullName: z
      .string()
      .trim()
      .min(2, "Укажите ваше имя (минимум 2 символа)")
      .max(100, "Имя слишком длинное"),
    email: z
      .string()
      .trim()
      .toLowerCase()
      .email("Введите корректный адрес электронной почты")
      .max(160),
    password: z
      .string()
      .min(6, "Пароль должен содержать минимум 6 символов")
      .max(128, "Пароль слишком длинный"),
    confirmPassword: z.string(),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: "Пароли не совпадают",
    path: ["confirmPassword"],
  });

export const loginSchema = z.object({
  login: z.string().trim().min(1, "Введите имя пользователя или email"),
  password: z.string().min(1, "Введите пароль"),
});

export const commentCreateSchema = z.object({
  content: z
    .string()
    .trim()
    .min(2, "Комментарий слишком короткий (минимум 2 символа)")
    .max(2000, "Комментарий не должен превышать 2000 символов"),
});

export const contactCreateSchema = z.object({
  name: z.string().trim().min(2, "Укажите ваше имя").max(120),
  email: z.string().trim().email("Введите корректный email").max(160),
  phone: z.string().trim().max(40).optional().or(z.literal("")),
  subject: z.string().trim().min(3, "Укажите тему обращения").max(160),
  message: z
    .string()
    .trim()
    .min(10, "Сообщение должно содержать минимум 10 символов")
    .max(3000, "Сообщение слишком длинное"),
});

export const newsPayloadSchema = z.object({
  title: z
    .string()
    .trim()
    .min(5, "Заголовок должен содержать минимум 5 символов")
    .max(240, "Заголовок слишком длинный"),
  excerpt: z
    .string()
    .trim()
    .min(15, "Краткое описание должно содержать минимум 15 символов")
    .max(500, "Краткое описание не должно превышать 500 символов"),
  content: z
    .string()
    .trim()
    .min(30, "Текст новости должен содержать минимум 30 символов")
    .max(30000, "Текст новости слишком длинный"),
  category: z.string().trim().min(2, "Выберите категорию").max(64),
  imageUrl: z
    .string()
    .trim()
    .min(1, "Добавьте изображение для новости")
    .refine(isValidImageSrc, "Некорректный путь или URL изображения"),
  publishedAt: z.string().trim().optional(),
  isPublished: z.boolean().optional().default(true),
});

export function getFirstZodError(err: z.ZodError): string {
  return err.issues[0]?.message ?? "Ошибка проверки данных";
}
