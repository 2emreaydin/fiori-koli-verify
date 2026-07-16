sap.ui.define([
    "sap/ui/core/mvc/Controller",
    "sap/ui/model/json/JSONModel",
    "sap/m/MessageBox",
    "sap/ui/model/Filter",
    "sap/ui/model/FilterOperator"
], (Controller, JSONModel, MessageBox, Filter, FilterOperator) => {
    "use strict";

    return Controller.extend("com.btc.koliverify.controller.verify", {
        onInit() {
            this.getOwnerComponent().getRouter()
                .getRoute("RouteVerify")
                .attachPatternMatched(this._onPatternMatched, this);
        },

        _onPatternMatched(oEvent) {
            const sDeliveryNo = oEvent.getParameter("arguments").deliveryNo;
            const oMockModel = this.getView().getModel("mock");
            const aDeliveries = oMockModel.getProperty("/deliveries");
            const oDelivery = aDeliveries.find((d) => d.deliveryNo === sDeliveryNo);

            if (!oDelivery) {
                MessageBox.error(this.getView().getModel("i18n").getResourceBundle().getText("scanDeliveryNotFound"));
                this.onNavBack();
                return;
            }

            const oWorkingCopy = JSON.parse(JSON.stringify(oDelivery));
            oWorkingCopy.parcels.forEach((p) => { p.status = "pending"; });
            oWorkingCopy.scannedCount = 0;

            oMockModel.setProperty("/currentDelivery", oWorkingCopy);

            const oSwitch = this.byId("idShowPendingOnlySwitch");
            oSwitch.setState(false);
            this.byId("idParcelList").getBinding("items").filter([]);

            this._focusInput();
        },

        _focusInput() {
            const oInput = this.byId("idParcelScanInput");
            if (oInput) {
                oInput.setValue("");
                oInput.focus();
            }
        },

        onInputParcelSubmit(oEvent) {
            const sParcelNo = (oEvent.getParameter("value") || "").trim();
            const oMockModel = this.getView().getModel("mock");
            const oMessageStrip = this.byId("idVerifyMessageStrip");

            if (!sParcelNo) {
                return;
            }

            const oDelivery = oMockModel.getProperty("/currentDelivery");
            const oParcel = oDelivery.parcels.find((p) => p.parcelNo === sParcelNo);

            if (!oParcel) {
                this._showMessage(oMessageStrip, "Error", this._getText("scanParcelNotInDelivery", [sParcelNo]));
                this._playFeedback(false);
                this._focusInput();
                return;
            }

            if (oParcel.status === "scanned") {
                this._showMessage(oMessageStrip, "Warning", this._getText("scanParcelAlreadyScanned", [sParcelNo]));
                this._playFeedback(false);
                this._focusInput();
                return;
            }

            oParcel.status = "scanned";
            oDelivery.scannedCount = oDelivery.parcels.filter((p) => p.status === "scanned").length;
            oMockModel.setProperty("/currentDelivery", oDelivery);

            oMessageStrip.setVisible(false);
            this._playFeedback(true);
            this._focusInput();
        },

        _showMessage(oMessageStrip, sType, sText) {
            oMessageStrip.setType(sType);
            oMessageStrip.setText(sText);
            oMessageStrip.setVisible(true);
        },

        _getText(sKey, aArgs) {
            return this.getView().getModel("i18n").getResourceBundle().getText(sKey, aArgs);
        },

        _playFeedback(bSuccess) {
            if (window.navigator && window.navigator.vibrate) {
                window.navigator.vibrate(bSuccess ? 60 : 200);
            }
        },

        onCompletePress() {
            const oDelivery = this.getView().getModel("mock").getProperty("/currentDelivery");
            MessageBox.success(
                this._getText("verifyCompleteMessage", [oDelivery.deliveryNo]),
                {
                    onClose: () => this.onNavBack()
                }
            );
        },

        onNavBack() {
            this.getOwnerComponent().getRouter().navTo("RouteScan");
        },

        onSwitchShowPendingOnlyChange(oEvent) {
            const bShowPendingOnly = oEvent.getParameter("state");
            const oBinding = this.byId("idParcelList").getBinding("items");
            const aFilters = bShowPendingOnly
                ? [new Filter("status", FilterOperator.NE, "scanned")]
                : [];
            oBinding.filter(aFilters);
        },

        formatProgressText(iScanned, iTotal) {
            if (iTotal === undefined) {
                return "";
            }
            return this._getText("verifyProgressText", [iScanned || 0, iTotal]);
        },

        formatProgressPercent(iScanned, iTotal) {
            if (!iTotal) {
                return 0;
            }
            return Math.round(((iScanned || 0) / iTotal) * 100);
        },

        formatStatusText(sStatus) {
            const oBundle = this.getView().getModel("i18n").getResourceBundle();
            switch (sStatus) {
                case "scanned": return oBundle.getText("statusScanned");
                case "error": return oBundle.getText("statusError");
                default: return oBundle.getText("statusPending");
            }
        },

        formatStatusState(sStatus) {
            switch (sStatus) {
                case "scanned": return "Success";
                case "error": return "Error";
                default: return "None";
            }
        },

        formatParcelIcon(sStatus) {
            return sStatus === "scanned" ? "sap-icon://shipping-status" : "sap-icon://package";
        }
    });
});
