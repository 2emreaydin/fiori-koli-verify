sap.ui.define([
    "sap/ui/core/mvc/Controller"
], (Controller) => {
    "use strict";

    return Controller.extend("com.btc.koliverify.controller.scan-to-verify", {
        onInit() {
            this.getView().addEventDelegate({
                onAfterShow: () => this._focusInput()
            }, this);
        },

        _focusInput() {
            const oInput = this.byId("idDeliveryScanInput");
            oInput.setValue("");
            oInput.focus();
        },

        onInputDeliverySubmit(oEvent) {
            const sDeliveryNo = (oEvent.getParameter("value") || "").trim();
            const oErrorStrip = this.byId("idScanErrorMessageStrip");

            if (!sDeliveryNo) {
                return;
            }

            const aDeliveries = this.getView().getModel("mock").getProperty("/deliveries");
            const oDelivery = aDeliveries.find((d) => d.deliveryNo === sDeliveryNo);

            if (!oDelivery) {
                oErrorStrip.setVisible(true);
                this._playErrorFeedback();
                this._focusInput();
                return;
            }

            oErrorStrip.setVisible(false);
            this.getOwnerComponent().getRouter().navTo("RouteVerify", {
                deliveryNo: sDeliveryNo
            });
        },

        _playErrorFeedback() {
            if (window.navigator && window.navigator.vibrate) {
                window.navigator.vibrate(200);
            }
        }
    });
});
