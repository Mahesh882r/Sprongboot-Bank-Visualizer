package com.bank.bankingvisualizer;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;

@SpringBootApplication(scanBasePackages = "com.bank")
public class BankingVisualizerApplication {
	public static void main(String[] args) {
		SpringApplication.run(BankingVisualizerApplication.class, args);
	}
}