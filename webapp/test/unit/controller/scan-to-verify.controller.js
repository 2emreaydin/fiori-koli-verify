/*global QUnit*/

sap.ui.define([
	"com/btc/koliverify/controller/scan-to-verify.controller"
], function (Controller) {
	"use strict";

	QUnit.module("scan-to-verify Controller");

	QUnit.test("I should test the scan-to-verify controller", function (assert) {
		var oAppController = new Controller();
		oAppController.onInit();
		assert.ok(oAppController);
	});

});
