"use client";
import * as React from "react";
import { Controller, FormProvider, useFormContext, useFormState, type ControllerProps, type FieldPath, type FieldValues } from "react-hook-form";

const Form = FormProvider;

type FieldContextValue = { name: string };
const FormFieldContext = React.createContext<FieldContextValue>({} as FieldContextValue);

const FormField = <TFieldValues extends FieldValues = FieldValues, TName extends FieldPath<TFieldValues> = FieldPath<TFieldValues>>(
  props: ControllerProps<TFieldValues, TName>,
) => (
  <FormFieldContext.Provider value={{ name: props.name }}>
    <Controller {...props} />
  </FormFieldContext.Provider>
);

type ItemContextValue = { id: string };
const FormItemContext = React.createContext<ItemContextValue>({} as ItemContextValue);

const useFormField = () => {
  const fieldContext = React.useContext(FormFieldContext);
  const itemContext = React.useContext(FormItemContext);
  const { getFieldState } = useFormContext();
  const formState = useFormState({ name: fieldContext.name });
  const fieldState = getFieldState(fieldContext.name, formState);
  if (!fieldContext.name) throw new Error("Form components must be used inside <FormField>");
  const { id } = itemContext;
  return { id, name: fieldContext.name, formItemId: `${id}-form-item`, formDescriptionId: `${id}-form-item-description`, formMessageId: `${id}-form-item-message`, ...fieldState };
};

function FormItem({ className = "", ...props }: React.ComponentProps<"div">) {
  const id = React.useId();
  return (
    <FormItemContext.Provider value={{ id }}>
      <div className={`grid gap-2 ${className}`} {...props} />
    </FormItemContext.Provider>
  );
}

function FormLabel({ className = "", ...props }: React.ComponentProps<"label">) {
  const { error, formItemId } = useFormField();
  return <label htmlFor={formItemId} data-error={!!error} className={`text-sm font-medium leading-none data-[error=true]:text-destructive ${className}`} {...props} />;
}

function FormControl({ children }: { children: React.ReactElement<Record<string, unknown>> }) {
  const { error, formItemId, formDescriptionId, formMessageId } = useFormField();
  return React.cloneElement(children, {
    id: formItemId,
    "aria-describedby": error ? `${formDescriptionId} ${formMessageId}` : formDescriptionId,
    "aria-invalid": !!error,
  });
}

function FormDescription({ className = "", ...props }: React.ComponentProps<"p">) {
  const { formDescriptionId } = useFormField();
  return <p id={formDescriptionId} className={`text-sm text-muted-foreground ${className}`} {...props} />;
}

function FormMessage({ className = "", children, ...props }: React.ComponentProps<"p">) {
  const { error, formMessageId } = useFormField();
  const body = error ? String(error.message ?? "") : children;
  if (!body) return null;
  return <p id={formMessageId} role="alert" className={`text-sm text-destructive ${className}`} {...props}>{body}</p>;
}

export { Form, FormItem, FormLabel, FormControl, FormDescription, FormMessage, FormField, useFormField };
