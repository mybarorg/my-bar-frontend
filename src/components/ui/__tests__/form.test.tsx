import { describe, it, expect, vi } from "vitest"
import { render, screen, waitFor } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import { useForm } from "react-hook-form"
import * as z from "zod"
import { zodResolver } from "@hookform/resolvers/zod"
import {
  Form,
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
  useFormField,
} from "../form"
import { Input } from "../input"

const formSchema = z.object({
  username: z.string().min(2, {
    message: "Username must be at least 2 characters.",
  }),
})

const TestForm = ({ onSubmit = vi.fn() }) => {
  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      username: "",
    },
  })

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-8">
        <FormField
          control={form.control}
          name="username"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Username</FormLabel>
              <FormControl>
                <Input placeholder="shadcn" {...field} />
              </FormControl>
              <FormDescription>
                This is your public display name.
              </FormDescription>
              <FormMessage />
            </FormItem>
          )}
        />
        <button type="submit">Submit</button>
      </form>
    </Form>
  )
}

describe("Form Component", () => {
  it("should render form with valid attributes", () => {
    render(<TestForm />)

    const input = screen.getByLabelText("Username")
    expect(input).toBeInTheDocument()
    expect(input).toHaveAttribute("aria-describedby")
    expect(input).toHaveAttribute("aria-invalid", "false")

    // Description should be present
    expect(
      screen.getByText("This is your public display name.")
    ).toBeInTheDocument()
  })

  it("should display error message and update aria attributes on validation failure", async () => {
    const user = userEvent.setup()
    render(<TestForm />)

    const submitBtn = screen.getByText("Submit")
    await user.click(submitBtn)

    await waitFor(() => {
      // Error message should appear
      expect(
        screen.getByText("Username must be at least 2 characters.")
      ).toBeInTheDocument()

      const input = screen.getByLabelText("Username")
      expect(input).toHaveAttribute("aria-invalid", "true")

      // aria-describedby should contain both description and message IDs
      const describedBy = input.getAttribute("aria-describedby")
      expect(describedBy).toMatch(/-form-item-description/)
      expect(describedBy).toMatch(/-form-item-message/)
    })
  })

  it("should render FormMessage with children if no error", () => {
    const CustomMessageForm = () => {
      const form = useForm()
      return (
        <Form {...form}>
          <FormField
            name="test"
            render={() => (
              <FormItem>
                <FormLabel>Test</FormLabel>
                <FormMessage>Custom Message</FormMessage>
              </FormItem>
            )}
          />
        </Form>
      )
    }

    render(<CustomMessageForm />)
    expect(screen.getByText("Custom Message")).toBeInTheDocument()
  })

  it("should not render FormMessage if no error and no children", () => {
    const EmptyMessageForm = () => {
      const form = useForm()
      return (
        <Form {...form}>
          <FormField
            name="test"
            render={() => (
              <FormItem>
                <FormLabel>Test</FormLabel>
                <FormMessage data-testid="empty-message" />
              </FormItem>
            )}
          />
        </Form>
      )
    }

    render(<EmptyMessageForm />)
    expect(screen.queryByTestId("empty-message")).not.toBeInTheDocument()
  })

  it("should throw error if useFormField is used outside FormField", () => {
    // Suppress console.error for this test as React logs the error
    const spy = vi.spyOn(console, "error").mockImplementation(() => {})

    const Wrapper = ({ children }: { children: React.ReactNode }) => {
      const form = useForm()
      return <Form {...form}>{children}</Form>
    }

    const InvalidComponent = () => {
      useFormField()
      return <div>Invalid</div>
    }

    expect(() =>
      render(
        <Wrapper>
          <InvalidComponent />
        </Wrapper>
      )
    ).toThrow("useFormField should be used within <FormField>")

    spy.mockRestore()
  })

  it("should throw error if useFormField is used inside FormField but outside FormItem", () => {
    const spy = vi.spyOn(console, "error").mockImplementation(() => {})

    const InvalidComponent = () => {
      useFormField()
      return <div>Invalid</div>
    }

    const Wrapper = () => {
      const form = useForm()
      return (
        <Form {...form}>
          <FormField name="test" render={() => <InvalidComponent />} />
        </Form>
      )
    }

    expect(() => render(<Wrapper />)).toThrow(
      "useFormField should be used within <FormItem>"
    )

    spy.mockRestore()
  })
})
