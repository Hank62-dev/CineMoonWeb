'use client'

import { zodResolver } from '@hookform/resolvers/zod'
import { useMutation, useQueryClient } from '@tanstack/react-query'
import { useState } from 'react'
import { useForm, type DefaultValues, type FieldValues, type Path, type Resolver } from 'react-hook-form'
import { accountQuery, accountSchema, type Member } from '@/entities/account'
import { request } from '@/shared/api/client'
import { messageOf } from '@/shared/api/problem'
import { Button } from '@/shared/ui/button'
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/shared/ui/form'
import { Input } from '@/shared/ui/input'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/shared/ui/tabs'
import { AuthFace, type Attention } from './AuthFace'
import { registerSchema, signInSchema, type Register, type SignIn } from '../model/forms'

interface Field<T> { name: Path<T & FieldValues>; label: string; type?: string; autoComplete: string }
interface Props<T extends FieldValues> { path: string; resolver: Resolver<T>; defaults: DefaultValues<T>; fields: Field<T>[]; submit: string; onDone?: (member: Member) => void }

function AccountForm<T extends FieldValues>({ path, resolver, defaults, fields, submit, onDone }: Props<T>) {
  const client = useQueryClient()
  const form = useForm<T>({ resolver, defaultValues: defaults })
  const send = useMutation({
    mutationFn: async (values: T) => (await request('POST', path, accountSchema, values)).member!,
    onSuccess: (member) => {
      client.setQueryData(accountQuery.queryKey, member)
      void client.invalidateQueries({ queryKey: ['seats'] })
      onDone?.(member)
    },
  })
  return (
    <Form {...form}>
      <form noValidate className="grid gap-5 pt-5" onSubmit={form.handleSubmit((values) => send.mutate(values))}>
        {fields.map(({ name, label, type = 'text', autoComplete }) => (
          <FormField key={name} control={form.control} name={name as Path<T>} render={({ field }) => (
            <FormItem>
              <FormLabel>{label}</FormLabel>
              <FormControl><Input type={type} autoComplete={autoComplete} className="h-14 px-5 text-lg!" {...field} /></FormControl>
              <FormMessage />
            </FormItem>
          )} />
        ))}
        {send.error && <p role="alert" className="text-sm text-destructive">{messageOf(send.error)}</p>}
        <Button type="submit" size="lg" disabled={send.isPending}>{submit}</Button>
      </form>
    </Form>
  )
}

const AWAY: Attention = { at: 0.5, secret: false, watching: false }
const FULL_LINE = 28

export function AuthForms({ onDone }: { onDone?: (member: Member) => void }) {
  const [attention, setAttention] = useState(AWAY)
  const follow = ({ target }: { target: EventTarget }) => {
    if (target instanceof HTMLInputElement) setAttention({ at: Math.min(1, target.value.length / FULL_LINE), secret: target.type === 'password', watching: true })
  }
  return (
    <div onFocus={follow} onInput={follow} onBlur={() => setAttention(AWAY)}>
      <AuthFace attention={attention} className="mx-auto mb-5 size-36" />
      <Tabs defaultValue="sign-in">
        <TabsList className="w-full">
          <TabsTrigger value="sign-in">Đăng nhập</TabsTrigger>
          <TabsTrigger value="register">Tạo tài khoản</TabsTrigger>
        </TabsList>
        <TabsContent value="sign-in">
          <AccountForm<SignIn> path="/account/session" resolver={zodResolver(signInSchema)} defaults={{ email: '', password: '' }} submit="Đăng nhập" onDone={onDone}
            fields={[{ name: 'email', label: 'Email', type: 'email', autoComplete: 'email' }, { name: 'password', label: 'Mật khẩu', type: 'password', autoComplete: 'current-password' }]} />
        </TabsContent>
        <TabsContent value="register">
          <AccountForm<Register> path="/account" resolver={zodResolver(registerSchema)} defaults={{ name: '', email: '', password: '' }} submit="Tạo tài khoản" onDone={onDone}
            fields={[{ name: 'name', label: 'Tên', autoComplete: 'name' }, { name: 'email', label: 'Email', type: 'email', autoComplete: 'email' }, { name: 'password', label: 'Mật khẩu, ít nhất 8 ký tự', type: 'password', autoComplete: 'new-password' }]} />
        </TabsContent>
      </Tabs>
    </div>
  )
}
