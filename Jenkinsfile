pipeline {
  agent any

  tools {
    nodejs 'nodejs'
  }

  options {
    buildDiscarder(logRotator(numToKeepStr: '15'))
    disableConcurrentBuilds()
    timestamps()
  }

  environment {
    CI = 'true'
  }

  stages {
    stage('Checkout') {
      steps {
        checkout scm
      }
    }

    stage('Install') {
      steps {
        sh 'node --version && npm --version'
        sh 'npm ci'
      }
    }

    stage('Typecheck') {
      steps {
        sh 'npm run typecheck'
        sh 'npm run lint'
      }
    }

    stage('Test') {
      steps {
        sh 'npm run test:coverage'
      }
    }

    stage('Build') {
      steps {
        sh 'npm run build'
        archiveArtifacts artifacts: 'dist/**/*', fingerprint: true
      }
    }
  }

  post {
    always {
      junit 'coverage/junit.xml'
      cobertura(
        autoUpdateHealth: false,
        autoUpdateStability: false,
        coberturaReportFile: 'coverage/cobertura-coverage.xml',
        conditionalCoverageTargets: '85, 80, 75',
        failNoReports: true,
        lineCoverageTargets: '90, 85, 80',
        sourceEncoding: 'UTF_8'
      )
      cleanWs()
    }
  }
}
