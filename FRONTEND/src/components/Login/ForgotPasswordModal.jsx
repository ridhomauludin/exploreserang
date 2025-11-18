import { useState } from "react";
import { Modal, Button, TextInput, Alert } from "flowbite-react";
import { useFormik } from "formik";
import * as Yup from "yup";
import { forgotPassword } from "../../services/authService";

const validationSchema = Yup.object({
  email: Yup.string()
    .email("Email tidak valid")
    .required("Email wajib diisi"),
  new_password: Yup.string()
    .min(6, "Password minimal 6 karakter")
    .required("Password wajib diisi"),
  confirm_password: Yup.string()
    .oneOf([Yup.ref("new_password")], "Konfirmasi password tidak sesuai")
    .required("Konfirmasi password wajib diisi"),
});

const ForgotPasswordModal = ({ open, onClose }) => {
  const [feedback, setFeedback] = useState(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const formik = useFormik({
    initialValues: {
      email: "",
      new_password: "",
      confirm_password: "",
    },
    validationSchema,
    onSubmit: async (values, { resetForm }) => {
      setFeedback(null);
      setIsSubmitting(true);
      try {
        const response = await forgotPassword(values);
        if (response.success) {
          setFeedback({
            type: "success",
            message: response.message,
          });
          resetForm();
          setTimeout(() => {
            setFeedback(null);
            onClose();
          }, 1500);
        } else {
          setFeedback({
            type: "failure",
            message: response.message,
          });
        }
      } catch (error) {
        setFeedback({
          type: "failure",
          message: error.message || "Gagal memperbarui password.",
        });
      } finally {
        setIsSubmitting(false);
      }
    },
  });

  const closeModal = () => {
    setFeedback(null);
    formik.resetForm();
    onClose();
  };

  return (
    <Modal show={open} size="md" onClose={closeModal} popup>
      <Modal.Header />
      <Modal.Body>
        <div className="space-y-4">
          <h3 className="text-xl font-semibold text-gray-900 dark:text-white text-center">
            Reset Password
          </h3>
          <p className="text-sm text-gray-600 text-center">
            Masukkan email dan password baru Anda untuk mengganti password
            sebelumnya.
          </p>

          {feedback && (
            <Alert color={feedback.type} className="w-full">
              {feedback.message}
            </Alert>
          )}

          <form onSubmit={formik.handleSubmit} className="space-y-4">
            <div>
              <TextInput
                id="email"
                name="email"
                type="email"
                placeholder="Email"
                value={formik.values.email}
                onChange={formik.handleChange}
                onBlur={formik.handleBlur}
                color={
                  formik.touched.email && formik.errors.email
                    ? "failure"
                    : undefined
                }
                required
              />
              {formik.touched.email && formik.errors.email && (
                <p className="text-sm text-red-500 mt-1">
                  {formik.errors.email}
                </p>
              )}
            </div>

            <div>
              <TextInput
                id="new_password"
                name="new_password"
                type="password"
                placeholder="Password baru"
                value={formik.values.new_password}
                onChange={formik.handleChange}
                onBlur={formik.handleBlur}
                color={
                  formik.touched.new_password && formik.errors.new_password
                    ? "failure"
                    : undefined
                }
                required
              />
              {formik.touched.new_password && formik.errors.new_password && (
                <p className="text-sm text-red-500 mt-1">
                  {formik.errors.new_password}
                </p>
              )}
            </div>

            <div>
              <TextInput
                id="confirm_password"
                name="confirm_password"
                type="password"
                placeholder="Konfirmasi password"
                value={formik.values.confirm_password}
                onChange={formik.handleChange}
                onBlur={formik.handleBlur}
                color={
                  formik.touched.confirm_password &&
                  formik.errors.confirm_password
                    ? "failure"
                    : undefined
                }
                required
              />
              {formik.touched.confirm_password &&
                formik.errors.confirm_password && (
                  <p className="text-sm text-red-500 mt-1">
                    {formik.errors.confirm_password}
                  </p>
                )}
            </div>

            <div className="flex justify-between gap-2 pt-2">
              <Button
                color="gray"
                type="button"
                className="flex-1"
                onClick={closeModal}
                disabled={isSubmitting}
              >
                Batal
              </Button>
              <Button
                color="customBlue"
                type="submit"
                className="flex-1"
                isProcessing={isSubmitting}
                disabled={isSubmitting}
              >
                Simpan Password
              </Button>
            </div>
          </form>
        </div>
      </Modal.Body>
    </Modal>
  );
};

export default ForgotPasswordModal;
