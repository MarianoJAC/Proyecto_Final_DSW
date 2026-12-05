function CartToast({ visible }) {
  if (!visible) return null

  return (
    <div className="cart-toast" role="status" aria-live="polite">
      PRODUCTO AGREGADO..!!
    </div>
  )
}

export default CartToast
